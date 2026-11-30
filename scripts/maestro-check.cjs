// Executar apenas em ambiente privado com as credenciais de produção.
const {merchants,indicators,dayAllowed}=require('../lib/maestro.cjs')
async function main(){
  const day=process.argv[2]
  if(!dayAllowed(day)) throw Error('data')
  const stores=await merchants()
  console.log('MAESTRO lojas',stores.length,'data',day)
  let ok=0
  for(const [index,store] of stores.entries()){
    try {
      const result=await indicators(store.id,day)
      console.log('MAESTRO loja',index+1,'status retornados',result.rows.length)
      ok++
    } catch(e){console.log('MAESTRO loja',index+1,'falha',e.upstream||0,e.message)}
  }
  console.log('MAESTRO respostas validas',ok,'de',stores.length)
  if(ok!==8||stores.length!==8) process.exitCode=1
}
main().catch(e=>{console.log('MAESTRO falha',e.message,e.upstream||0);process.exitCode=1})
