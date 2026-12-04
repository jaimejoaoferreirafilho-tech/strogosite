Deno.serve(async req=>{
const reply=(status:number,data:unknown)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
const k=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),url=Deno.env.get("SUPABASE_URL");
if(!k||!url)return reply(503,{stage:"database_config"});
if(req.method!=="POST")return reply(405,{stage:"method"});
const secret=Deno.env.get("MAESTRO_CRON_SECRET");const supplied=req.headers.get("x-maestro-cron-secret")??"";if(!secret||secret.length<64||supplied.length!==secret.length)return reply(403,{stage:"auth"});let diff=0;for(let i=0;i<secret.length;i++)diff|=secret.charCodeAt(i)^supplied.charCodeAt(i);if(diff!==0)return reply(403,{stage:"auth"});
const clientId=Deno.env.get("IFOOD_ORDERS_PRODUCTION_CLIENT_ID"),clientSecret=Deno.env.get("IFOOD_ORDERS_PRODUCTION_CLIENT_SECRET");
if(!clientId||!clientSecret)return reply(503,{stage:"orders_config"});
const base="https://merchant-api.ifood.com.br";
const rpc=(name:string,body:unknown)=>fetch(url+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:k,Authorization:"Bearer "+k,"Content-Type":"application/json"},body:JSON.stringify(body),redirect:"error",signal:AbortSignal.timeout(7000)});
try{
const t=await fetch(base+"/authentication/v1.0/oauth/token",{method:"POST",body:new URLSearchParams({grantType:"client_credentials",clientId,clientSecret}),redirect:"error",signal:AbortSignal.timeout(8000)});
if(!t.ok)return reply(502,{stage:"oauth",http:t.status});
const {accessToken}=await t.json();if(typeof accessToken!=="string"||!accessToken)return reply(502,{stage:"token"});
const q=await rpc("maestro_pending_commercial_orders",{p_limit:5});if(!q.ok)return reply(502,{stage:"pending",http:q.status});
const rows=await q.json();let saved=0,failed=0;const errors:Record<string,number>={};
const fail=(s:string)=>{failed++;errors[s]=(errors[s]??0)+1};
const cents=(v:unknown)=>{if(typeof v!=="number"||!Number.isFinite(v)||v<0||!Number.isSafeInteger(Math.round(v*100)))throw Error("amount");return Math.round(v*100)};
for(const row of rows){
try{
const r=await fetch(base+"/order/v1.0/orders/"+encodeURIComponent(row.order_id),{headers:{Authorization:"Bearer "+accessToken},redirect:"error",signal:AbortSignal.timeout(8000)});
if(!r.ok){fail("http_"+r.status);if([401,403,429].includes(r.status))break;continue}
const d=await r.json();if(d.id!==row.order_id||d.merchant?.id!==row.merchant_id||!Array.isArray(d.items)||!Number.isFinite(Date.parse(d.createdAt)))throw Error("identity");
const lines:any[]=[];
const add=(x:any,n:number,j:number)=>{if(typeof x.externalCode!=="string"||!x.externalCode.trim()||x.externalCode.length>128||!Number.isSafeInteger(x.quantity)||x.quantity<=0)throw Error("line");lines.push({line_no:n,option_no:j,external_code:x.externalCode,quantity:x.quantity})};
d.items.forEach((x:any,n:number)=>{add(x,n,-1);let j=0;const walk=(a:any,depth:number)=>{if(depth>16||!Array.isArray(a))throw Error("options");for(const o of a){add(o,n,j++);walk(o.options??[],depth+1)}};walk(x.options??[],0)});
const s=await rpc("maestro_save_commercial_order",{p_id:d.id,p_merchant:row.merchant_id,p_created:d.createdAt,p_total:cents(d.total?.orderAmount),p_subtotal:cents(d.total?.subTotal),p_lines:lines});if(!s.ok){fail("save_"+s.status);continue}saved++;
}catch{fail("invalid_or_unavailable")}
}
return reply(200,{saved,failed,errors});
}catch{return reply(502,{stage:"processing"})}
});