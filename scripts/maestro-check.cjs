// Saída privada para conciliação por índice, data e status. Não registrar tokens.
const {merchants,indicators,dayAllowed,uuid}=require('../lib/maestro.cjs')
async function main(){
  const [first,last=first,ids]=process.argv.slice(2)
  if(!dayAllowed(first)||!dayAllowed(last)||first>last||
    (Date.parse(last)-Date.parse(first))/86400000>6) throw Error('periodo')
  const stores=ids?ids.split(',').map(id=>({id})):await merchants()
  if(!stores.length||stores.some(s=>!uuid.test(s.id))||new Set(stores.map(s=>s.id)).size!==stores.length) throw Error('lojas')
  let failures=0
  for(let time=Date.parse(first);time<=Date.parse(last);time+=86400000){
    const day=new Date(time).toISOString().slice(0,10)
    let success=0
    for(const [i,store] of stores.entries()){
      try {
        const {rows}=await indicators(store.id,day)
        console.log('MAESTRO '+JSON.stringify({day,i,rows:rows.map(({status,count})=>({status,count}))}))
        success++
      } catch(e){console.log('MAESTRO '+JSON.stringify({day,i,error:e.message,http:e.upstream||0}));failures++}
    }
    if(!success) break
  }
  if(stores.length!==8||failures) process.exitCode=1
}
main().catch(e=>{console.log('MAESTRO falha',e.message,e.upstream||0);process.exitCode=1})
