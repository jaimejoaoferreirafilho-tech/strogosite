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
    const q=req.query||{},id=q.orderId; if(Object.keys(q).some(k=>!['orderId','action','reason'].includes(k))||(id&&!uuid.test(id))||(req.method==='POST'&&!id))return res.status(400).end(); if(q.action && (!id||!['reasons','cancel'].includes(q.action)|| (q.action==='reasons'?req.method!=='GET':req.method!=='POST')))return res.status(400).end(); if(id){const ev=await fetch(project+'/rest/v1/maestro_orders_test_events?order_id=eq.'+id+'&select=id&limit=1',options);if(!ev.ok||!(await ev.json()).length)return res.status(403).end()}
    const clientId=process.env.IFOOD_ORDERS_TEST_CLIENT_ID,clientSecret=process.env.IFOOD_ORDERS_TEST_CLIENT_SECRET
    if(!clientId||!clientSecret) return res.status(503).json({etapa:'configuracao'})
    const base='https://merchant-api.ifood.com.br'
    const token=await fetch(base+'/authentication/v1.0/oauth/token',{method:'POST',body:new URLSearchParams({grantType:'client_credentials',clientId,clientSecret}),redirect:'error',signal:AbortSignal.timeout(7000)})
    if(!token.ok)return res.status(502).json({etapa:'autenticacao',http:token.status})
    const t=await token.json()
    if(typeof t.accessToken!=='string'||!t.accessToken)return res.status(502).json({etapa:'token'})
    if(id){const u=base+'/order/v1.0/orders/'+id,h={Authorization:'Bearer '+t.accessToken};const r=await fetch(u,{headers:h,redirect:'error',signal:AbortSignal.timeout(7000)});if(!r.ok)return res.status(502).json({etapa:'pedido',http:r.status});const d=await r.json();if(d.id!==id||d.merchant?.id!==merchantId)return res.status(403).end();if(q.action){const terminal=await fetch(project+'/rest/v1/maestro_orders_test_events?order_id=eq.'+id+'&code=in.(CAN,CON)&select=id&limit=1',options);if(!terminal.ok)return res.status(503).end();if((await terminal.json()).length)return res.status(409).json({etapa:'pedido_encerrado'});const rr=await fetch(u+'/cancellationReasons',{headers:h,redirect:'error',signal:AbortSignal.timeout(7000)});if(!rr.ok||rr.status===204){const e=await rr.json().catch(()=>({}));return res.status(502).json({etapa:'motivos',http:rr.status,erro:typeof e.code==='string'?e.code.slice(0,100):null});}const data=await rr.json();const raw=Array.isArray(data)?data:data.reasons;const valid=v=>typeof v==='string'&&v.trim()&&v!=='undefined'&&v!=='null';const reasons=Array.isArray(raw)?raw.map(x=>({code:String(x.code??x.cancelCodeId??x.cancellationCode??x.cancellationCodeId??x.cancelCode??x.reasonCode??x.id??''),description:x.description})).filter(x=>valid(x.code)):null;if(!Array.isArray(reasons)||!reasons.length)return res.status(502).json({etapa:'formato_motivos',campos:Array.isArray(raw)?Object.keys(raw[0]||{}):[],amostra:Array.isArray(raw)?raw.slice(0,1).map(x=>Object.fromEntries(Object.entries(x).filter(([k,v])=>/code|id|reason|description/i.test(k)&&['string','number'].includes(typeof v)))):[]});if(q.action==='reasons')return res.json({orderId:id,reasons:reasons.map(x=>({code:x.code,description:x.description}))});if(typeof q.reason!=='string'||!valid(q.reason)||!reasons.some(x=>String(x.code)===q.reason))return res.status(400).json({etapa:'motivo_invalido'});const c=await fetch(u+'/requestCancellation',{method:'POST',headers:{...h,'Content-Type':'application/json'},body:JSON.stringify({reason:q.reason}),redirect:'error',signal:AbortSignal.timeout(7000)});const e=await c.json().catch(()=>({}));return res.status(c.status===202?200:502).json({etapa:'cancelamento',http:c.status,orderId:id,reason:q.reason,erro:typeof e.code==='string'?e.code.slice(0,100):null,aguardandoEvento:c.status===202})}if(req.method==='POST'){const c=await fetch(u+'/confirm',{method:'POST',headers:h,redirect:'error',signal:AbortSignal.timeout(7000)});return res.status(c.status===202?200:502).json({etapa:'confirmacao',http:c.status,orderId:id,aguardandoEvento:c.status===202})}return res.json({id:d.id,displayId:d.displayId,orderType:d.orderType,orderTiming:d.orderTiming,items:d.items,createdAt:d.createdAt})}
    const status=await fetch(base+'/merchant/v1.0/merchants/'+merchantId+'/status',{headers:{Authorization:'Bearer '+t.accessToken},redirect:'error',signal:AbortSignal.timeout(7000)})
    if(!status.ok)return res.status(502).json({etapa:'status',autenticado:true,http:status.status})
    const rows=await status.json()
    if(!Array.isArray(rows)||!rows.length)return res.status(502).json({etapa:'formato_status',autenticado:true})
    return res.json({ambiente:'TESTE',merchantId,autenticado:true,consultadoEm:new Date().toISOString(),status:rows.map(r=>({operation:r.operation,salesChannel:r.salesChannel,available:r.available,state:r.state,validations:(Array.isArray(r.validations)?r.validations:[]).map(v=>({code:v.code,state:v.state}))}))})
  }catch(e){return res.status(502).json({etapa:'servico'})}
}
