'use strict'
const {persistCommercialOrder}=require('./maestro-commercial-storage.cjs');
async function recoverCommercialOrders({projectUrl,serviceKey,readOrder,fetcher=fetch,limit=25}){
 if(!serviceKey||!projectUrl||typeof readOrder!=='function')throw Error('commercial_config');
 const res=await fetcher(projectUrl+'/rest/v1/rpc/maestro_pending_commercial_orders',{method:'POST',redirect:'error',signal:AbortSignal.timeout(7000),headers:{apikey:serviceKey,Authorization:'Bearer '+serviceKey,'Content-Type':'application/json'},body:JSON.stringify({p_limit:limit})});
 if(!res.ok)throw Error('pending_orders_'+res.status);
 const pending=await res.json();
 if(!Array.isArray(pending))throw Error('pending_format');
 const result={saved:0,failed:0,stopped:false};
 for(const row of pending){
  try{
   const raw=await readOrder(row.order_id);
   if(raw.id!==row.order_id||raw.merchant?.id!==row.merchant_id)throw Error('order_identity');
   await persistCommercialOrder(raw,{projectUrl,serviceKey,fetcher});
   result.saved++;
  }catch(e){result.failed++;if([401,403,429].includes(e.upstream)){result.stopped=true;break}}
 }
 return result;
}
module.exports={recoverCommercialOrders};
