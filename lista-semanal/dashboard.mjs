const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const integer=n=>n.toLocaleString('pt-BR')
const iso=d=>d.toISOString().slice(0,10)
const yesterday=()=>iso(new Date(Date.parse(new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'})+'T12:00:00Z')-86400000))
export function chunks(start,end){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||start>end||end>yesterday())throw Error('Selecione datas encerradas válidas.')
  let d=new Date(start+'T12:00:00Z'),last=new Date(end+'T12:00:00Z')
  if(!Number.isFinite(+d)||!Number.isFinite(+last)||iso(d)!==start||iso(last)!==end||+last-+d>365*86400000)throw Error('Período máximo: 366 dias.')
  const out=[]
  while(d<=last){const e=new Date(Math.min(+last,Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0,12)));out.push([iso(d),iso(e)]);d=new Date(+e+86400000)}
  return out
}
export function totals(results){
  let product=0,gmv=0,orders=0,cancelled=0
  for(const result of results)for(const row of result.rows){
    if(row.status==='CONCLUDED'){product+=row.gmvWithoutDelivery;gmv+=row.gmv;orders+=row.count}
    if(row.status==='CANCELLED')cancelled+=row.count
  }
  return {product,gmv,delivery:gmv-product,orders,cancelled,ticket:orders?product/orders:null}
}
export function mountDashboard({db,admin}){
  const el=id=>document.getElementById(id)
  let stores=[],generation=0,loaded=false,timer,controller
  const city=el('dashCity'),brand=el('dashBrand'),list=el('dashStores'),period=el('dashPeriod'),start=el('dashStart'),end=el('dashEnd'),out=el('dashCards'),note=el('dashNote'),table=el('dashTable'),run=el('dashRun')
  async function query(path){
    const session=(await db.auth.getSession()).data.session
    if(!admin()||!session)throw Error('Acesso administrativo necessário.')
    const r=await fetch('/api/maestro'+path,{headers:{Authorization:'Bearer '+session.access_token},cache:'no-store',signal:controller?.signal})
    if(!r.ok){const info=await r.json().catch(()=>({}));throw Error('HTTP '+r.status+(info.etapa?' · '+info.etapa:'')+(info.http?' · iFood '+info.http:''))}
    return r.json()
  }
  function preset(){
    const y=yesterday(),d=new Date(y+'T12:00:00Z'),today=new Date(+d+86400000)
    if(period.value==='custom')return
    if(period.value==='year'){start.value=today.getUTCFullYear()+'-01-01';end.value=y}
    else if(period.value==='previous'){start.value=iso(new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth()-1,1,12)));end.value=iso(new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),0,12)))}
    else {start.value=iso(new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),1,12)));end.value=y}
  }
  function clear(){generation++;controller?.abort();clearTimeout(timer);run.disabled=false;out.replaceChildren();table.replaceChildren();note.textContent='Atualizando indicadores…';if(loaded)timer=setTimeout(()=>run.onclick(),350)}
  function choices(){
    list.replaceChildren()
    for(const s of stores.filter(s=>(!city.value||s.unit===city.value)&&(!brand.value||s.brand===brand.value))){
      const label=document.createElement('label'),input=document.createElement('input')
      input.type='checkbox';input.value=s.id;input.checked=true;input.onchange=clear;label.append(input,document.createTextNode(' '+s.name));list.append(label)
    }
    clear()
  }
  function card(label,value,detail='',type=''){
    const box=document.createElement('div');box.className='dash-card '+type
    for(const [tag,txt] of [['span',label],['strong',value],['small',detail]]){const n=document.createElement(tag);n.textContent=txt;box.append(n)}
    out.append(box)
  }
  function render(results,failures,expected,selected,ranges){
    out.replaceChildren();table.replaceChildren()
    const t=totals(results),complete=results.length===expected&&failures.length===0
    const v=n=>complete?money(n):'—',i=n=>complete?integer(n):'—'
    card('GMV Produto',v(t.product),'Sem entrega · pedidos concluídos')
    card('Entrega cobrada',v(t.delivery),'Diferença entre GMV total e produto','blue')
    card('Ticket médio',complete&&t.ticket!==null?money(t.ticket):'—','GMV produto ÷ pedidos concluídos')
    card('GMV Total',v(t.gmv),'Inclui entrega')
    card('Pedidos concluídos',i(t.orders))
    card('Pedidos cancelados',i(t.cancelled),'Cancelamentos integrais por status')
    const full=ranges.filter(([a,b])=>a.endsWith('-01')&&b===iso(new Date(Date.UTC(+a.slice(0,4),+a.slice(5,7),0,12)))&&b<yesterday().slice(0,7)+'-01')
    const monthly=totals(results.filter(r=>full.some(([a,b])=>r.day===a&&r.end===b)))
    card('GMV médio mês',complete&&full.length?money(monthly.product/full.length):'—','Somente meses completos encerrados')
    for(const label of ['CMV acumulado','CMV / GMV Produto %','CLE acumulado','CLE / GMV %','Lucro líquido acumulado','Lucro líquido médio mês','Lucro líquido % GMV','Margem de segurança'])card(label,'—',label.startsWith('CMV')?'Aguardando integração de custos e estoque':'Aguardando integração financeira','pending')
    note.textContent=(complete?'Consulta concluída':'Consulta incompleta: indicadores bloqueados')+' · '+results.length+'/'+expected+' períodos/lojas respondidos · '+failures.length+' falhas. Dados iFood sujeitos a revisão; não representam todos os canais.'
    const head=document.createElement('tr');for(const label of ['Loja','GMV produto','Pedidos','Ticket médio','Cobertura']){const th=document.createElement('th');th.textContent=label;head.append(th)}table.append(head)
    for(const s of selected){const r=results.filter(r=>r.id===s.id),t=totals(r),ok=r.length===ranges.length,tr=document.createElement('tr');for(const val of [s.name,ok?money(t.product):'—',ok?integer(t.orders):'—',ok&&t.ticket!==null?money(t.ticket):'—',r.length+'/'+ranges.length]){const td=document.createElement('td');td.textContent=val;tr.append(td)}table.append(tr)}
    if(failures.length)note.textContent+=' Falhas: '+failures.slice(0,4).join('; ')
  }
  run.onclick=async()=>{
    if(!admin())return
    clearTimeout(timer);controller?.abort();controller=new AbortController();const g=++generation;run.disabled=true;out.replaceChildren();table.replaceChildren()
    try{
      const ranges=chunks(start.value,end.value),ids=[...list.querySelectorAll('input:checked')].map(x=>x.value),selected=stores.filter(s=>ids.includes(s.id))
      if(!selected.length)throw Error('Selecione pelo menos uma loja.')
      const tasks=selected.flatMap(s=>ranges.map(([a,b])=>({s,a,b}))),results=[],failures=[];let cursor=0
      note.textContent='Consultando iFood: 0/'+tasks.length
      async function worker(){while(g===generation&&cursor<tasks.length){const {s,a,b}=tasks[cursor++];try{const r=await query('?id='+encodeURIComponent(s.id)+'&day='+a+'&end='+b);if(r.id!==s.id||r.day!==a||r.end!==b||!Array.isArray(r.rows))throw Error('Resposta sem cobertura confirmada');results.push(r)}catch(e){failures.push(s.name+' '+a+': '+e.message)}if(g===generation)note.textContent='Consultando iFood: '+(results.length+failures.length)+'/'+tasks.length}}
      await Promise.all([worker(),worker(),worker()])
      if(g===generation)render(results,failures,tasks.length,selected,ranges)
    }catch(e){if(g===generation)note.textContent=e.message}
    finally{if(g===generation)run.disabled=false}
  }
  city.onchange=brand.onchange=choices
  period.onchange=()=>{preset();clear()}
  start.onchange=end.onchange=()=>{period.value='custom';clear()}
  el('dashAll').onclick=()=>{city.value='';brand.value='';choices()}
  return async function open(){
    if(!admin()||loaded)return
    try{start.max=end.max=yesterday();preset();stores=(await query('')).map(s=>({...s,unit:s.name.split(' · ')[0],brand:s.name.split(' · ').slice(1).join(' · ')}));if(stores.length!==8)throw Error('Cadastro de lojas incompleto.')
      for(const [select,values] of [[city,[...new Set(stores.map(s=>s.unit))]],[brand,[...new Set(stores.map(s=>s.brand))]]])for(const value of values){const o=document.createElement('option');o.value=o.textContent=value;select.append(o)}
      loaded=true;choices();await run.onclick()
    }catch(e){note.textContent=e.message}
  }
}
