const test=require('node:test'),assert=require('node:assert/strict');const {project,reduceEvents,summarize}=require('../lib/maestro-commercial.cjs');
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const raw={id:id(1),merchant:{id:id(2)},createdAt:'2026-12-04T12:00:00Z',total:{orderAmount:65.2,subTotal:60},customer:{name:'PRIVATE'},items:[{externalCode:'A',quantity:2,options:[{externalCode:'B',quantity:1}]}]};
test('allowlist excludes customer',()=>{const o=project(raw);assert.equal(o.totalCents,6520);assert.equal(o.customer,undefined);assert.equal(o.items[0].options[0].code,'B')});
test('duplicates and late confirmation cannot undo cancellation',()=>{const e={id:id(3),orderId:id(1),code:'CAN'};const states=reduceEvents([e,e,{id:id(4),orderId:id(1),code:'CFM'}]);assert.equal(states.get(id(1)),'CAN');assert.equal(summarize([project(raw)],states).get(id(2)).cancelledCount,1)});
test('completed counted once, duplicate snapshots rejected',()=>{const o=project(raw),s=reduceEvents([{id:id(3),orderId:id(1),code:'CON'}]);assert.equal(summarize([o],s).get(id(2)).completedCents,6520);assert.throws(()=>summarize([o,o],s),/duplicate_order/)});
test('missing product code remains unmapped',()=>assert.equal(project({...raw,items:[{quantity:1}]}).items[0].code,null));
