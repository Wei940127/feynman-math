import assert from 'node:assert/strict'
import {schedule} from '../pathways.js'
import {formulaLab} from '../selection.js'
import worker from '../relay/worker.mjs'
const now=Date.now()
const one=schedule({},true,now)
assert.equal(one.round,1)
assert.equal(schedule({...one,result:'pass'},true,now).due,one.due)
assert.equal(schedule(one,true,one.due).round,2)
assert.equal(schedule(one,false,now).round,0)
assert.equal(formulaLab('y = −2x + 1')[7][0][3],-2)
assert.equal(formulaLab('y = x²')[0],'二次函数')
const env={MODEL:'fixture',MODEL_KEY:'test-only',CLASS_CODE:'example-not-a-real-code',CHAT_URL:'https://example.invalid/',LIMIT:{limit:async()=>({success:true})}}
const origin='https://wei940127.github.io'
function send(code,site=origin){
 const body=JSON.stringify({prompt:'math'})
 return worker.fetch(new Request('https://example.invalid/teach',{method:'POST',headers:{origin:site,'content-type':'application/json','content-length':String(body.length),authorization:'Bearer '+code},body}),env)
}
assert.equal((await send('wrong')).status,401)
assert.equal((await send(env.CLASS_CODE,'https://example.invalid')).status,403)
const fetch=globalThis.fetch
try{
 globalThis.fetch=async()=>Response.json({choices:[{message:{content:'fixture'}}]})
 assert.deepEqual(await (await send(env.CLASS_CODE)).json(),{answer:'fixture'})
 env.LIMIT.limit=async()=>({success:false})
 assert.equal((await send(env.CLASS_CODE)).status,429)
}finally{globalThis.fetch=fetch}
console.log('Review schedule, formula parsing and simulated relay checks passed')

import {coefficients,polynomial} from '../formula.js'
assert.deepEqual(coefficients('y = 2x² − 4x + 1'),[2,-4,1])
assert.deepEqual(coefficients('y=-x+3'),[0,-1,3])
assert.equal(coefficients('y=sin(x)'),undefined)
assert.deepEqual(polynomial(2,-4,1,1),{y:-1,h:1,k:-1,delta:8})
assert.equal(polynomial(0,0,5,2).root,null)
