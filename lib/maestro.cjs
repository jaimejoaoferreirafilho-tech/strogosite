const base = 'https://merchant-api.ifood.com.br'
const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i
let cached, pending

function dayAllowed(day, now = new Date()) {
  if (!/^\d{4}-\d\d-\d\d$/.test(day)) return false
  const date = new Date(day + 'T12:00:00Z')
  return Number.isFinite(+date) && date.toISOString().startsWith(day + 'T') &&
    day < now.toLocaleDateString('en-CA', {timeZone:'America/Sao_Paulo'})
}

async function request(stage, path, options) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(base + path, {...options, redirect:'error', signal:AbortSignal.timeout(7000)})
    if (res.ok) return res.json()
    if (attempt < 2 && [429,500,503].includes(res.status)) {
      const seconds = Number(res.headers.get('retry-after'))
      if (Number.isFinite(seconds) && seconds <= 2) {
        await new Promise(resolve => setTimeout(resolve, Math.max(seconds*1000, 250*2**attempt)))
        continue
      }
    }
    throw Object.assign(new Error(stage), {upstream:res.status})
  }
}

async function issueToken() {
  const {IFOOD_CLIENT_ID:clientId, IFOOD_CLIENT_SECRET:clientSecret} = process.env
  if (!clientId || !clientSecret) throw Error('configuracao')
  const token = await request('autenticacao','/authentication/v1.0/oauth/token', {
    method:'POST', body:new URLSearchParams({grantType:'client_credentials',clientId,clientSecret})
  })
  if (!token.accessToken) throw Error('formato_token')
  cached = {value:token.accessToken, until:Date.now() + (Number(token.expiresIn)-60)*1000}
  return cached.value
}

async function authorized(stage, path, options={}) {
  for (let i=0; i<2; i++) {
    if (!(cached?.until > Date.now())) await (pending ||= issueToken().finally(()=>{pending=null}))
    const token = cached.value
    try {
      return await request(stage,path,{...options,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'}})
    } catch(e) {
      if (i || e.upstream !== 401) throw e
      if (cached?.value === token) cached=null
    }
  }
}

async function merchants() {
  const result=[], seen=new Set()
  for(let page=1; page<=50; page++) {
    const rows=await authorized('lojas','/merchant/v1.0/merchants?page='+page+'&size=100')
    if(!Array.isArray(rows)) throw Error('formato_lojas')
    for(const row of rows) {
      if(!uuid.test(row.id)||seen.has(row.id)) throw Error('cadastro_lojas')
      seen.add(row.id)
      result.push({id:row.id,name:row.name})
    }
    if(rows.length<100) return result
  }
  throw Error('paginacao_lojas')
}

async function indicators(id, day, end=day) {
  if(!uuid.test(id)||!dayAllowed(day)||!dayAllowed(end)||end<day||Date.parse(end)-Date.parse(day)>30*86400000) throw Error('parametros')
  const rows=[], seen=new Set()
  for(let page=1; page<=20; page++) {
    const body={filter:{salesChannel:['IFOOD'],referenceDate:{gte:day+' 00:00:00',lte:end+' 23:59:59'}},
      agg:{groupBy:{fields:['orderStatus']},metrics:{gmv:['sum'],gmvWithoutDelivery:['sum']}},page,size:20}
    const data=await authorized('analytics','/analytics/v1.0/merchants/'+id+'/orders/kpis',{method:'POST',body:JSON.stringify(body)})
    if(data.currentPage!==page||!Number.isInteger(data.totalPages)||data.totalPages<0||
      !(Array.isArray(data.data)||(data.totalItems===0&&data.data===null))) throw Error('formato_analytics')
    for(const r of data.data||[]) {
      const status=r.groupByKey?.value?.orderStatus, count=r.groupByKey?.count
      if(typeof status!=='string'||seen.has(status)||!Number.isSafeInteger(count)||count<0||
        !Number.isFinite(r.gmv?.sum)||!Number.isFinite(r.gmvWithoutDelivery?.sum)) throw Error('formato_indicadores')
      seen.add(status)
      rows.push({status,count,gmv:r.gmv.sum,gmvWithoutDelivery:r.gmvWithoutDelivery.sum})
    }
    if(page>=data.totalPages) {
      if(rows.length!==data.totalItems) throw Error('cobertura_analytics')
      return {day,end,id,rows}
    }
  }
  throw Error('paginacao_analytics')
}
async function orderShape(id) {
  if(!uuid.test(id)) throw Error('parametros')
  const order=await authorized('order','/order/v1.0/orders/'+id)
  if(order.id!==id||!Array.isArray(order.items)) throw Error('formato_pedido')
  return {items:order.items.length,itemsWithOptions:order.items.filter(r=>Array.isArray(r.options)&&r.options.length).length}
}
module.exports={merchants,indicators,dayAllowed,uuid,orderShape}
