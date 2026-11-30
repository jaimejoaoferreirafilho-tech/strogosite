const test=require('node:test'), assert=require('node:assert/strict')
const core=require('../lib/maestro.cjs')
test('corte da data usa São Paulo, inclusive à meia-noite UTC',()=>{
  const now=new Date('2026-11-30T01:00:00Z')
  assert.equal(core.dayAllowed('2026-11-29',now),false)
  assert.equal(core.dayAllowed('2026-11-28',now),true)
  assert.equal(core.dayAllowed('2026-02-30',now),false)
})
test('comparação exige data, loja, controle único e critério',async()=>{
  const {compare}=await import('../lista-semanal/maestro.mjs')
  const r={day:'2026-11-28',id:'a',rows:[{status:'CONCLUDED',count:3},{status:'CANCELLED',count:1}]}
  const c={id_loja:'a',data_venda:r.day,total_pedidos:'3',status_coleta:'OK'}
  assert.match(compare([c],r,'completed'),/diferença .* 0$/)
  assert.match(compare([c],r,'all'),/diferença .* 1$/)
  assert.match(compare([c],r,''),/Pendente/)
  assert.match(compare([c,c],r,'all'),/duplicado/)
  assert.match(compare([{...c,id_loja:'b'}],r,'all'),/Sem controle/)
  assert.match(compare([{...c,status_coleta:'PRELIMINAR'}],r,'all'),/pendente/)
})
test('OAuth, descoberta e Analytics em transporte simulado',async t=>{
  process.env.IFOOD_CLIENT_ID='teste';process.env.IFOOD_CLIENT_SECRET='teste'
  const id='aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb', day='2026-11-28'
  t.mock.method(global,'fetch',async(url,opts)=>{
    if(url.endsWith('/token')) return Response.json({accessToken:'teste',expiresIn:3600})
    assert.equal(opts.headers.Authorization,'Bearer teste')
    if(url.includes('/merchant/v1.0/')) return Response.json([{id,name:'Loja'}])
    const body=JSON.parse(opts.body)
    assert.equal(body.filter.referenceDate.gte,day+' 00:00:00')
    return Response.json({data:[{groupByKey:{value:{orderStatus:'CONCLUDED'},count:4},gmv:{sum:40},gmvWithoutDelivery:{sum:35}}],currentPage:1,totalItems:1,totalPages:1})
  })
  assert.equal((await core.merchants())[0].id,id)
  assert.equal((await core.indicators(id,day)).rows[0].count,4)
})
test('rota recusa requisição sem sessão antes de acessar serviços',async()=>{
  const handler=require('../api/maestro.js')
  const res={setHeader(){},status(code){this.code=code;return this},end(){}}
  await handler({method:'GET',headers:{}},res)
  assert.equal(res.code,401)
})
test('autorização exige perfil admin aprovado e ativo',async t=>{
  const handler=require('../api/maestro.js')
  const id='aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb'
  let profile={role:'admin',approved:true,archived_at:null}
  t.mock.method(global,'fetch',async url=>{
    if(url.endsWith('/auth/v1/user')) return Response.json({id})
    if(url.includes('/profiles?')) return Response.json([profile])
    if(url.includes('/maestro_merchants?')) return Response.json([{id,brand:'Casa',unit_code:'JOI'}])
    throw Error('unexpected')
  })
  const req={method:'GET',headers:{authorization:'Bearer test'},query:{}}
  const res={setHeader(){},status(code){this.code=code;return this},end(){},json(data){this.data=data}}
  await handler(req,res)
  assert.equal(res.data[0].name,'JOI · Casa')
  for (const denied of [{role:'loja',approved:true},{role:'admin',approved:false},{role:'admin',approved:true,archived_at:'2026-11-01'}]){
    profile={archived_at:null,...denied}
    await handler(req,res)
    assert.equal(res.code,403)
  }
})
