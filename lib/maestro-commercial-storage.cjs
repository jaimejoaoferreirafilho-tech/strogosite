'use strict'
const {project}=require('./maestro-commercial.cjs');
async function persistCommercialOrder(raw,{projectUrl,serviceKey,fetcher=fetch}){
 const o=project(raw);
 const lines=o.items.flatMap((i,n)=>[{line_no:n,option_no:-1,external_code:i.code,quantity:i.quantity},...i.options.map((v,j)=>({line_no:n,option_no:j,external_code:v.code,quantity:v.quantity}))]);
 if(!serviceKey||!projectUrl)throw Error('commercial_config');
 const res=await fetcher(projectUrl+'/rest/v1/rpc/maestro_save_commercial_order',{method:'POST',redirect:'error',signal:AbortSignal.timeout(7000),headers:{apikey:serviceKey,Authorization:'Bearer '+serviceKey,'Content-Type':'application/json'},body:JSON.stringify({p_id:o.id,p_merchant:o.merchantId,p_created:o.createdAt,p_total:o.totalCents,p_subtotal:o.subtotalCents,p_lines:lines})});
 if(!res.ok)throw Error('commercial_save_'+res.status);
 return {id:o.id,lines:lines.length};
}
module.exports={persistCommercialOrder};
