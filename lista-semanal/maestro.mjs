export function compare(control, result, basis) {
  const matches=control.filter(r=>r.data_venda===result.day && r.id_loja===result.id)
  if(matches.length!==1) return matches.length?'Controle duplicado':'Sem controle Toqan'
  const r=matches[0]
  if(!['OK','SEM_VENDAS','VALIDADO'].includes(r.status_coleta)) return 'Coleta pendente: '+r.status_coleta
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

  const auditButton=el('maestroAuditWeek'), downloadButton=el('maestroAuditDownload')
  let lastAudit=null
  const columns=['data_venda','unidade','marca','id_loja','status_toqan','pedidos_toqan','pedidos_ifood','diferenca','situacao']
  const csvField=value=>{
    let v=String(value??'')
    if(/^[\s]*[=+@-]/.test(v))v="'"+v
    return '"'+v.replace(/"/g,'""')+'"'
  }
  function renderAudit(rows,dates,stores,progress='') {
    const out=el('maestroAuditResult');out.replaceChildren()
    const settled=rows.filter(Boolean), total=dates.length*stores.length
    const count=status=>settled.filter(row=>row.situacao===status).length
    const p=document.createElement('p')
    p.textContent=dates[0]+' a '+dates.at(-1)+' · '+stores.length+' lojas · '+settled.length+'/'+total+' consultas. '+progress
    out.append(p)
    if(!settled.length)return
    const counts=document.createElement('p')
    counts.textContent='Concordantes: '+count('CONCORDANTE')+' · Divergentes: '+count('DIVERGENTE')+
      ' · Pendentes: '+settled.filter(r=>r.situacao.startsWith('PENDENTE')).length+
      ' · Erros de consulta: '+count('ERRO_API')
    out.append(counts)
    const incidents=settled.filter(r=>r.situacao!=='CONCORDANTE')
    if(!incidents.length)return
    const table=document.createElement('table'),head=document.createElement('tr')
    for(const label of ['Data','Loja','Toqan','iFood','Diferença','Situação']) {
      const th=document.createElement('th');th.textContent=label;head.append(th)
    }
    table.append(head)
    for(const row of incidents) {
      const tr=document.createElement('tr')
      for(const value of [row.data_venda,row.unidade+' · '+row.marca,row.pedidos_toqan,row.pedidos_ifood,row.diferenca,row.situacao]) {
        const td=document.createElement('td');td.textContent=value;tr.append(td)
      }
      table.append(tr)
    }
    out.append(table)
  }
  auditButton.onclick=async()=>{
    if(!el('salesControl').files.length) {
      el('maestroAuditResult').textContent='Selecione antes o CSV CONTROLE_COLETA_IFOOD.csv do Toqan.'
      return
    }
    const end=el('maestroDay').value
    if(!/^\d{4}-\d{2}-\d{2}$/.test(end)){
      el('maestroAuditResult').textContent='Selecione a última data encerrada para auditar os sete dias anteriores, incluindo essa data.'
      return
    }
    const basis=el('maestroBasis').value
    if(!basis){
      el('maestroAuditResult').textContent='Confirme o critério de comparação dos pedidos.'
      return
    }
    auditButton.disabled=true;downloadButton.disabled=true;lastAudit=null
    try {
      const control=await readControl()
      const stores=await query('')
      if(stores.length!==8)throw Error('Cadastro incompleto: esperadas oito lojas, encontradas '+stores.length+'.')
      const last=new Date(end+'T12:00:00Z')
      if(!Number.isFinite(+last)||last.toISOString().slice(0,10)!==end)throw Error('Data inválida.')
      const dates=Array.from({length:7},(_,i)=>new Date(+last-(6-i)*86400000).toISOString().slice(0,10))
      const tasks=dates.flatMap(day=>stores.map(store=>({day,store})))
      const results=Array(tasks.length);let cursor=0
      renderAudit(results,dates,stores,'Iniciando conferência de leitura…')
      async function worker(){
        while(cursor<tasks.length){
          const i=cursor++, {day,store}=tasks[i]
          const row={data_venda:day,unidade:store.name.split(' · ')[0],marca:store.name.split(' · ').slice(1).join(' · '),id_loja:store.id,
            status_toqan:'',pedidos_toqan:'',pedidos_ifood:'',diferenca:'',situacao:''}
          const matches=control.filter(c=>c.data_venda===day&&c.id_loja===store.id)
          if(matches.length===1){
            row.status_toqan=matches[0].status_coleta
            row.pedidos_toqan=matches[0].total_pedidos
          }
          try {
            const direct=await query('?day='+encodeURIComponent(day)+'&id='+encodeURIComponent(store.id))
            row.pedidos_ifood=direct.rows.filter(r=>basis==='all'||r.status==='CONCLUDED').reduce((n,r)=>n+r.count,0)
            if(matches.length!==1)row.situacao=matches.length?'PENDENTE_CONTROLE_DUPLICADO':'PENDENTE_SEM_CONTROLE'
            else if(!['OK','VALIDADO','SEM_VENDAS'].includes(row.status_toqan))row.situacao='PENDENTE_'+row.status_toqan
            else if(!/^\d+$/.test(row.pedidos_toqan)||!Number.isSafeInteger(Number(row.pedidos_toqan))||
              (row.status_toqan==='SEM_VENDAS'&&Number(row.pedidos_toqan)!==0))row.situacao='PENDENTE_CONTROLE_INVALIDO'
            else {
              row.diferenca=row.pedidos_ifood-Number(row.pedidos_toqan)
              row.situacao=row.diferenca?'DIVERGENTE':'CONCORDANTE'
            }
          }catch(e){row.situacao='ERRO_API';row.detalhe=e.message}
          results[i]=row
          renderAudit(results,dates,stores,'Conferência em andamento…')
        }
      }
      await Promise.all(Array.from({length:3},()=>worker()))
      renderAudit(results,dates,stores,'Conferência encerrada. Os dados não foram gravados no servidor.')
      lastAudit=results
      downloadButton.disabled=false
    }catch(e){el('maestroAuditResult').textContent='Auditoria não concluída: '+e.message}
    finally{auditButton.disabled=false}
  }
  downloadButton.onclick=()=>{
    if(!lastAudit)return
    const headers=[...columns,'detalhe'],lines=[headers.map(csvField).join(';')]
    for(const row of lastAudit)lines.push(headers.map(key=>csvField(row[key])).join(';'))
    const blob=new Blob(['\uFEFF'+lines.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'})
    const href=URL.createObjectURL(blob), a=document.createElement('a')
    a.href=href;a.download='MAESTRO_AUDITORIA_7_DIAS_'+el('maestroDay').value+'.csv';a.click()
    setTimeout(()=>URL.revokeObjectURL(href),1000)
  }

}
