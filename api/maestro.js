const {indicators,dayAllowed,uuid}=require('../lib/maestro.cjs')
const project='https://xbpzjvxocnnqefajsnto.supabase.co'
const apikey='sb_publishable_PDAhCRKVtK1gZ0SItLyeMA_R-q6D9vt'
module.exports=async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  if(req.method!=='GET') return res.status(405).end()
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
    const {day,id,end}=req.query
    const registry=await fetch(project+'/rest/v1/maestro_merchants?select=id,unit_code,brand&order=unit_code,brand',options)
    if(!registry.ok) return res.status(503).end()
    const stores=await registry.json()
    if(day===undefined&&id===undefined&&end===undefined) return res.json(stores.map(s=>({id:s.id,name:s.unit_code+' · '+s.brand})))
    if(typeof id!=='string'||!uuid.test(id)||typeof day!=='string'||!dayAllowed(day)) return res.status(400).end()
    if(end!==undefined&&(typeof end!=='string'||!dayAllowed(end)||end<day||Date.parse(end)-Date.parse(day)>30*86400000)) return res.status(400).end()
    if(!stores.some(store=>store.id===id)) return res.status(404).end()
    return res.json(await indicators(id,day,end))
  } catch(e) {
    const known=['autenticacao','lojas','analytics','configuracao','formato_analytics','formato_indicadores','cobertura_analytics','formato_token','cadastro_lojas','formato_lojas','paginacao_lojas','paginacao_analytics']
    return res.status(502).json({etapa:known.includes(e.message)?e.message:'servico',http:e.upstream||null})
  }
}
