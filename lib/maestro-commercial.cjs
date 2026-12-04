'use strict'
// Pure commercial projection. No network, order mutations or stock writes.
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
function money(v){if(typeof v!=='number'||!Number.isFinite(v)||v<0||!Number.isSafeInteger(Math.round(v*100)))throw Error('invalid_money');return Math.round(v*100)}
function qty(v){if(!Number.isSafeInteger(v)||v<=0)throw Error('invalid_quantity');return v}
function code(v){return typeof v==='string'&&v.trim()&&v.length<=128?v.trim():null}
function optionsOf(items,depth=0){if(depth>16||!Array.isArray(items))throw Error('invalid_options');return items.flatMap(o=>[{code:code(o.externalCode),quantity:qty(o.quantity)},...optionsOf(o.options??[],depth+1)])}
function project(order){
 if(!uuid.test(order?.id||'')||!uuid.test(order?.merchant?.id||'')||!Array.isArray(order.items)||!Number.isFinite(Date.parse(order.createdAt)))throw Error('invalid_order');
 return {id:order.id,merchantId:order.merchant.id,createdAt:new Date(order.createdAt).toISOString(),totalCents:money(order.total?.orderAmount),subtotalCents:money(order.total?.subTotal),items:order.items.map(i=>({code:code(i.externalCode),quantity:qty(i.quantity),options:optionsOf(i.options??[])}))};
}
const ranks={PLC:1,CFM:2,RTP:3,DSP:4,CON:5,CAN:6};
function reduceEvents(events){
 const seen=new Set(),orders=new Map();
 for(const e of events){if(!uuid.test(e?.id||'')||!uuid.test(e?.orderId||''))throw Error('invalid_event');if(seen.has(e.id))continue;seen.add(e.id);if(!Object.hasOwn(ranks,e.code))continue;const old=orders.get(e.orderId);if(!old||ranks[e.code]>ranks[old])orders.set(e.orderId,e.code)}
 return orders;
}
function summarize(orders,states){
 const result=new Map(),seen=new Set();
 for(const o of orders){if(seen.has(o.id))throw Error('duplicate_order');seen.add(o.id);const status=states.get(o.id);if(!['CFM','RTP','DSP','CON','CAN'].includes(status))continue;const row=result.get(o.merchantId)||{confirmedCents:0,completedCents:0,cancelledCents:0,activeCount:0,completedCount:0,cancelledCount:0};if(status==='CAN'){row.cancelledCents+=o.totalCents;row.cancelledCount++}else if(status==='CON'){row.completedCents+=o.totalCents;row.completedCount++}else{row.confirmedCents+=o.totalCents;row.activeCount++}result.set(o.merchantId,row)}
 return result;
}
module.exports={project,reduceEvents,summarize};
