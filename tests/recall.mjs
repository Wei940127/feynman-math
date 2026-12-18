import assert from 'node:assert/strict'
import {schedule,state,parts} from '../recall.js'
let now=Date.UTC(2026,0,1)
let item
assert.equal(state(item,now),'未练')
for(const days of [1,3,7,14,30,30]){
 item=schedule(item,true,now)
 assert.equal(item.due-now,days*86400000)
 assert.equal(schedule(item,true,now+500),item)
 assert.equal(state(item,now),days<7?'学习中':'已巩固')
 now=item.due
 assert.equal(state(item,now),'到期')
}
item=schedule(item,false,now)
assert.equal(state(item,now),'待重练')
assert.equal(state(item,now+600000),'到期')
assert.equal(schedule(item,true,now+600000).stage,1)
assert.match(parts('bilingual',{}),/bi-/)
console.log('Recall checks passed')
assert.equal(parts('herring'),'')
assert.match(parts('misplace'),/mis-/)
