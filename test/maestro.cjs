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


test('auditoria Maestro de sete dias distingue divergência, pendência e falha sem gravar dados',async()=>{
  const {readFileSync}=require('node:fs')
  const {join}=require('node:path')
  const source=readFileSync(join(__dirname,'../lista-semanal/maestro.mjs'),'utf8')
    .replaceAll('export function ','function ')
  const element=()=>({children:[],disabled:false,value:'',textContent:'',files:[],
    replaceChildren(){this.children=[]},append(v){this.children.push(v)}})
  const names=['maestroRun','maestroDay','maestroBasis','maestroResult',
    'maestroAuditWeek','maestroAuditDownload','maestroAuditResult','salesControl']
  const elements=Object.fromEntries(names.map(name=>[name,element()]))
  elements.maestroDay.value='2026-11-29'
  elements.maestroBasis.value='completed'
  elements.salesControl.files=[{name:'controle.csv'}]
  const document={getElementById:name=>elements[name],createElement:()=>element()}
  const ids=Array.from({length:8},(_,i)=>'aaaaaaaa-1111-2222-3333-'+String(i).padStart(12,'0'))
  const days=Array.from({length:7},(_,i)=>new Date(Date.parse('2026-11-23T12:00:00Z')+
    86400000*i).toISOString().slice(0,10))
  const controls=days.flatMap(day=>ids.map((id,i)=>({
    data_venda:day,id_loja:id,
    total_pedidos:day==='2026-11-24'&&i===0?'2':'3',
    status_coleta:day==='2026-11-25'&&i===1?'PRELIMINAR':'OK'
  })))
  const fetchMock=async url=>{
    if(url==='/api/maestro')return {ok:true,json:async()=>ids.map((id,i)=>({
      id,name:'JOI · '+(i%2?'PRIMO PARMA':'CASA DO ESTROGONOFE')
    }))}
    const day=decodeURIComponent(url.match(/day=([^&]+)/)?.[1]||'')
    const id=decodeURIComponent(url.match(/id=([^&]+)/)?.[1]||'')
    if(day==='2026-11-26'&&id===ids[2])return {
      ok:false,status:502,json:async()=>({etapa:'analytics'})
    }
    return {ok:true,json:async()=>({
      day,id,rows:[{status:'CONCLUDED',count:3},{status:'CANCELLED',count:1}]
    })}
  }
  const module=new Function('document','fetch',source+';return {mount,compare}')(document,fetchMock)
  module.mount({
    db:{auth:{getSession:async()=>({data:{session:{access_token:'sessao-ficticia'}}})}},
    readControl:async()=>controls
  })
  await elements.maestroAuditWeek.onclick()
  const summary=elements.maestroAuditResult.children.find(x=>
    x.textContent?.startsWith('Concordantes:'))?.textContent
  assert.match(summary,/Concordantes: 53/)
  assert.match(summary,/Divergentes: 1/)
  assert.match(summary,/Pendentes: 1/)
  assert.match(summary,/Erros de consulta: 1/)
  assert.equal(elements.maestroAuditDownload.disabled,false)
})
