export function compare(control, result, basis) {
  const matches=control.filter(r=>r.data_venda===result.day && r.id_loja===result.id)
  if(matches.length!==1) return matches.length?'Controle duplicado':'Sem controle Toqan'
  const r=matches[0]
  if(!['OK','SEM_VENDAS'].includes(r.status_coleta)) return 'Coleta pendente: '+r.status_coleta
  if(!/^\d+$/.test(r.total_pedidos)||!Number.isSafeInteger(Number(r.total_pedidos))) return 'Total Toqan inválido'
  const n=Number(r.total_pedidos)
  if(r.status_coleta==='SEM_VENDAS'&&n!==0) return 'Controle inconsistente'
  if(!basis) return 'Pendente: confirmar o critério de total_pedidos'
  const total=result.rows.filter(row=>basis==='all'||row.status==='CONCLUDED').reduce((sum,row)=>sum+row.count,0)
  return 'Toqan '+n+' · iFood '+total+' · diferença (iFood − Toqan) '+(total-n)
}

export function mount({db,readControl}) {
  const el=id=>document.getElementById(id)
  async function query(path) {
    const session=(await db.auth.getSession()).data.session
    if(!session) throw Error('Entre novamente no portal.')
    const r=await fetch('/api/maestro'+path,{headers:{Authorization:'Bearer '+session.access_token},cache:'no-store'})
    if(!r.ok) {
      const info=await r.json().catch(()=>({}))
      throw Error('Consulta indisponível (HTTP '+r.status+(info.etapa?', '+info.etapa:'')+(info.http?' '+info.http:'')+').')
    }
    return r.json()
  }
  el('maestroRun').onclick=async()=>{
    const day=el('maestroDay').value, basis=el('maestroBasis').value, out=el('maestroResult')
    if(!day) {out.textContent='Selecione a data da venda.';return}
    el('maestroRun').disabled=true
    out.textContent='Consultando lojas…'
    try {
      const control=el('salesControl').files.length?await readControl():[]
      let stores, discovery=''
      try {stores=await query('')}
      catch(e) {
        const ids=[...new Set(control.filter(r=>r.data_venda===day).map(r=>r.id_loja))]
        if(!ids.length) throw e
        stores=ids.map(id=>({id,name:id})); discovery=e.message+' Lojas obtidas do controle Toqan.'
      }
      out.replaceChildren()
      const note=document.createElement('p')
      note.textContent=day+' · '+stores.length+' lojas na consulta (esperadas: 8). '+discovery
      out.append(note)
      for(const store of stores) {
        const line=document.createElement('p');out.append(line)
        line.textContent=store.name+' — consultando…'
        try {
          const result=await query('?day='+encodeURIComponent(day)+'&id='+encodeURIComponent(store.id))
          const summary=result.rows.map(r=>r.status+': '+r.count+' pedidos, GMV '+r.gmv.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})).join(' / ')
          line.textContent=store.name+' — '+(summary||'Sem registros retornados')+' · '+compare(control,result,basis)
        } catch(e) {line.textContent=store.name+' — '+e.message}
      }
      const missing=new Set(control.filter(r=>r.data_venda===day&&!stores.some(s=>s.id===r.id_loja)).map(r=>r.id_loja))
      if(missing.size) note.textContent+=' Lojas do controle fora da listagem: '+[...missing].join(', ')
    } catch(e) {out.textContent=e.message}
    finally {el('maestroRun').disabled=false}
  }
}
