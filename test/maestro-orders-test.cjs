const test=require('node:test')
const assert=require('node:assert/strict')
const handler=require('../api/maestro-orders-test')
const id='00000000-0000-4000-8000-000000000101'
const merchant='c641c6cd-d481-4d51-a038-babd4eb74b97'
async function run(t,query,options={}){
  const sent=[]
  t.mock.method(global,'fetch',async(url,init)=>{
    let body
    if(url.includes('/auth/v1/user'))body={id}
    else if(url.includes('/profiles?'))body=[{role:'admin',approved:true,archived_at:null}]
    else if(url.includes('/maestro_orders_test_events?'))body=(options.codes||['PLC']).map(code=>({code}))
    else if(url.endsWith('/token'))body={accessToken:'test'}
    else if(url.endsWith(id))body={id,merchant:{id:options.merchant||merchant},orderType:'DELIVERY',delivery:{deliveredBy:options.by||'MERCHANT'}}
    else if(url.endsWith('/cancellationReasons'))body=options.reasons??{reasons:[{code:'503',description:'Indisponível'}]}
    else{sent.push([url.split('/').pop(),init.body]);return new Response(null,{status:202})}
    return Response.json(body)
  })
  const res={code:200,setHeader(){},status(code){this.code=code;return this},end(){},json(body){this.body=body}}
  await handler({query:{orderId:id,...query},headers:{authorization:'Bearer test'},method:query.action==='reasons'?'GET':'POST'},res)
  return {res,sent}
}
process.env.IFOOD_ORDERS_TEST_CLIENT_ID='test'
process.env.IFOOD_ORDERS_TEST_CLIENT_SECRET='test'
for(const [name,query,options,status,endpoint] of [
  ['código oficial no corpo',{action:'cancel',reason:'503'},{},200,'requestCancellation'],
  ['motivo textual retornado',{action:'cancel',reason:'503'},{reasons:['503']},200,'requestCancellation'],
  ['ignora código inválido se outro campo tem valor',{action:'cancel',reason:'503'},{reasons:[{code:'undefined',cancelCodeId:503}]},200,'requestCancellation'],
  ['rejeita motivo ausente',{action:'cancel',reason:'undefined'},{},409],
  ['rejeita motivo expirado',{action:'cancel',reason:'503'},{reasons:[]},409],
  ['rejeita pedido cancelado',{action:'cancel',reason:'503'},{codes:['CAN','PLC']},409],
  ['rejeita outra loja',{action:'cancel',reason:'503'},{merchant:id},403],
  ['confirma pedido recebido',{},{},200,'confirm'],
  ['pronto após confirmação',{action:'ready'},{codes:['CFM']},200,'readyToPickup'],
  ['despacho após pronto',{action:'dispatch'},{codes:['CFM','RTP']},200,'dispatch'],
  ['sem despacho antes de pronto',{action:'dispatch'},{codes:['CFM']},409],
  ['sem despacho de logística iFood',{action:'dispatch'},{codes:['CFM','RTP'],by:'IFOOD'},409],
  ['sem segundo despacho',{action:'dispatch'},{codes:['CFM','RTP','DSP']},409],
  ['consulta sem motivos',{action:'reasons'},{reasons:[]},200],
]){
  test(name,async t=>{
    const {res,sent}=await run(t,query,options)
    assert.equal(res.code,status)
    assert.deepEqual(sent.map(x=>x[0]),endpoint?[endpoint]:[])
    if(endpoint==='requestCancellation')assert.deepEqual(JSON.parse(sent[0][1]),{cancellationCode:query.reason})
    if(query.action==='reasons')assert.deepEqual(res.body.reasons,[])
  })
}
