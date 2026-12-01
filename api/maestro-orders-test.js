const {uuid}=require('../lib/maestro.cjs')
const project='https://xbpzjvxocnnqefajsnto.supabase.co'
const apikey='sb_publishable_PDAhCRKVtK1gZ0SItLyeMA_R-q6D9vt'
module.exports=async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  if(!['GET','POST'].includes(req.method)) return res.status(405).end()
  const authorization=req.headers.authorization
  if(!/^Bearer [\w.-]+$/.test(authorization||'')) return res.status(401).end()
  try {
    const options={headers:{authorization,apikey},redirect:'error',signal:AbortSignal.timeout(6000)}
    const auth=await fetch(project+'/auth/v1/user',options)
    if(!auth.ok) return res.status(auth.status>=500?503:401).end()
    const user=await auth.json()
    if(!uuid.test(user.id)) return res.status(401).end()
    const profile=await fetch(project+'/rest/v1/profiles?id=eq.'+user.id+'&select=role,approved,archived_at',options)
    if(!profile.ok) return res.status(503).end()
    const [p]=await profile.json()
    if(!p||p.role!=='admin'||p.approved!==true||p.archived_at!==null) return res.status(403).end()
    const merchantId='c641c6cd-d481-4d51-a038-babd4eb74b97'
    const {orderId:id, action, reason}=req.query||{}
    const methods={reasons:'GET',cancel:'POST',ready:'POST',dispatch:'POST'}
    if(Object.keys(req.query||{}).some(k=>!['orderId','action','reason'].includes(k)) ||
       (id!==undefined && (typeof id!=='string'||!uuid.test(id))) ||
       (action!==undefined && (!id||typeof action!=='string'||methods[action]!==req.method)) ||
       (reason!==undefined && action!=='cancel') || (req.method==='POST'&&!id)) return res.status(400).end()
    let codes
    if(id){
      const events=await fetch(project+'/rest/v1/maestro_orders_test_events?merchant_id=eq.'+merchantId+'&order_id=eq.'+id+'&select=code&order=received_at.desc',options)
      if(!events.ok)return res.status(503).end()
      codes=(await events.json()).map(event=>event.code)
      if(!codes.length)return res.status(403).end()
    }
    const clientId=process.env.IFOOD_ORDERS_TEST_CLIENT_ID,clientSecret=process.env.IFOOD_ORDERS_TEST_CLIENT_SECRET
    if(!clientId||!clientSecret) return res.status(503).json({etapa:'configuracao'})
    const base='https://merchant-api.ifood.com.br'
    const token=await fetch(base+'/authentication/v1.0/oauth/token',{method:'POST',body:new URLSearchParams({grantType:'client_credentials',clientId,clientSecret}),redirect:'error',signal:AbortSignal.timeout(7000)})
    if(!token.ok)return res.status(502).json({etapa:'autenticacao',http:token.status})
    const t=await token.json()
    if(typeof t.accessToken!=='string'||!t.accessToken)return res.status(502).json({etapa:'token'})
    if(id){
      const url=base+'/order/v1.0/orders/'+id
      const headers={Authorization:'Bearer '+t.accessToken}
      const request=(suffix,init={})=>fetch(url+suffix,{...init,headers:{...headers,...init.headers},redirect:'error',signal:AbortSignal.timeout(7000)})
      const detail=await request('')
      if(!detail.ok)return res.status(502).json({etapa:'pedido',http:detail.status})
      const d=await detail.json()
      if(d.id!==id||d.merchant?.id!==merchantId)return res.status(403).end()
      const terminal=codes.includes('CAN')||codes.includes('CON')
      const confirmed=codes.includes('CFM')
      const ready=codes.includes('RTP')
      const dispatched=codes.includes('DSP')
      const ownDelivery=d.orderType==='DELIVERY' && d.delivery?.deliveredBy==='MERCHANT'
      const allowed={
        confirm:codes.includes('PLC')&&!confirmed,
        ready:confirmed&&!ready&&!dispatched&&(d.orderType==='TAKEOUT'||d.orderType==='DELIVERY'),
        dispatch:confirmed&&ready&&!dispatched&&ownDelivery
      }
      if(!action&&req.method==='GET')return res.json({id,displayId:d.displayId,orderType:d.orderType,orderTiming:d.orderTiming,items:d.items,createdAt:d.createdAt,codes,actions:terminal?[]:Object.keys(allowed).filter(k=>allowed[k])})
      if(terminal)return res.status(409).json({etapa:'pedido_encerrado',codes})
      let suffix,body,stage
      if(action==='reasons'||action==='cancel'){
        const result=await request('/cancellationReasons')
        if(!result.ok)return res.status(502).json({etapa:'motivos',http:result.status})
        const data=result.status===204?[]:await result.json()
        const rows=Array.isArray(data)?data:data?.reasons
        if(!Array.isArray(rows))return res.status(502).json({etapa:'formato_motivos'})
        const reasons=[]
        for(const row of rows){
          const values=typeof row==='object'&&row!==null?
            [row.code,row.cancelCodeId,row.cancellationCode,row.cancellationCodeId,row.cancelCode,row.reasonCode,row.id]:[row]
          const value=values.find(v=>(typeof v==='string'||Number.isSafeInteger(v))&&v.toString().trim()&&!['undefined','null'].includes(v.toString().trim().toLowerCase()))
          if(value!==undefined)reasons.push({code:String(value).trim(),description:typeof row?.description==='string'?row.description:''})
        }
        if(rows.length&&!reasons.length)return res.status(502).json({etapa:'formato_motivos',campos:Object.keys(rows[0]||{}).slice(0,16)})
        if(action==='reasons')return res.json({orderId:id,reasons})
        if(!reasons.some(x=>x.code===reason))return res.status(409).json({etapa:'motivo_indisponivel'})
        suffix='/requestCancellation';body={cancellationCode:reason};stage='cancelamento'
      }else{
        const command=action||'confirm'
        if(!allowed[command])return res.status(409).json({etapa:'acao_indisponivel',codes})
        suffix={confirm:'/confirm',ready:'/readyToPickup',dispatch:'/dispatch'}[command]
        stage={confirm:'confirmacao',ready:'pronto',dispatch:'despacho'}[command]
      }
      const response=await request(suffix,{method:'POST',...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
      const err=response.ok?{}:await response.json().catch(()=>({}))
      const known={InvalidParameter:'Parâmetro inválido',OrderExceededCancellationDeadline:'Prazo de cancelamento excedido',OrderHasACancellationInProgress:'Cancelamento em andamento',OrderNotFound:'Pedido não encontrado'}
      const candidates=[err?.code,err?.error?.code,err?.errors?.[0]?.code,err?.errorCode]
      const errorCode=candidates.find(x=>typeof x==='string'&&/^[a-zA-Z][a-zA-Z0-9_.-]{0,99}$/.test(x))
      let latestCodes=codes
      if(response.status===400&&action==='cancel'){
        const latest=await fetch(project+'/rest/v1/maestro_orders_test_events?merchant_id=eq.'+merchantId+'&order_id=eq.'+id+'&select=code&order=received_at.desc',options).catch(()=>null)
        if(latest?.ok)latestCodes=(await latest.json()).map(e=>e.code)
      }
      const diagnostic=errorCode?(known[errorCode]||errorCode):latestCodes.includes('CAN')?'Pedido já cancelado':latestCodes.includes('CAR')?'Solicitação de cancelamento registrada; verificar eventos':response.status===204?'Nenhuma política de cancelamento disponível':response.status===400?'iFood rejeitou sem código de erro reconhecido; verificar prazo e estado do pedido':null
      const rawMessage=[err?.message,err?.error?.message,err?.errors?.[0]?.message].find(x=>typeof x==='string')
      const detailMessage=rawMessage&&/^[\p{L}\p{N}\s.,:;_()\[\]'"-]{1,300}$/u.test(rawMessage)&&!/@|token|secret|password|bearer|credential|cpf|authorization/i.test(rawMessage)&&!/[0-9]{5,}/.test(rawMessage)?rawMessage:null
      return res.status(response.status===202?200:502).json({etapa:stage,http:response.status,orderId:id,aguardandoEvento:response.status===202,erro:response.status===202?null:[diagnostic,detailMessage].filter(Boolean).join(' — '),codes:latestCodes})
    }
    const status=await fetch(base+'/merchant/v1.0/merchants/'+merchantId+'/status',{headers:{Authorization:'Bearer '+t.accessToken},redirect:'error',signal:AbortSignal.timeout(7000)})
    if(!status.ok)return res.status(502).json({etapa:'status',autenticado:true,http:status.status})
    const rows=await status.json()
    if(!Array.isArray(rows)||!rows.length)return res.status(502).json({etapa:'formato_status',autenticado:true})
    return res.json({ambiente:'TESTE',merchantId,autenticado:true,consultadoEm:new Date().toISOString(),status:rows.map(r=>({operation:r.operation,salesChannel:r.salesChannel,available:r.available,state:r.state,validations:(Array.isArray(r.validations)?r.validations:[]).map(v=>({code:v.code,state:v.state}))}))})
  }catch(e){return res.status(502).json({etapa:'servico'})}
}

