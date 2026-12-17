import assert from 'node:assert/strict'
import {analyze} from '../extract.js'
import {labs,matchLab} from '../labs.js'
import {diagnose} from '../workshop.js?next=1'
const sample=['前言\n绝对值','第一章\n数与运算\n1 绝对值\n数轴上的点到原点的距离叫做绝对值。','2 相反数\n3 判断正误：']
const index=analyze(sample,'one')
assert.equal(index.nodes.find(n=>n.name==='绝对值').p,2)
assert.deepEqual(index.outline.map(n=>n.name),['数与运算','绝对值','相反数'])
assert.equal(index.nodes.find(n=>n.name==='相反数').chapter,'数与运算')
assert.equal(analyze(sample,'two').nodes.find(n=>n.name==='绝对值').k,'绝对值')
assert.match(diagnose('去掉负号',matchLab('绝对值')),/距离/)
assert.match(diagnose('适用于所有三角形',matchLab('勾股定理')),/等边/)
assert.ok(labs.length>=30)
for(const lab of labs){
 if(!lab[8])continue
 for(const bound of [1,2,3]){
  const args=lab[7].map(s=>s[bound])
  const [svg,report]=lab[8](...args)
  assert.doesNotMatch(svg+report,/NaN|Infinity/)
 }
}
import {project} from '../projection.js'
import {parsePlan} from '../inquiry.js'
const shadow=params=>project(params).rods[0].shadow
assert.ok(shadow({sun:45,tilt:45,az:180})<1e-8)
assert.equal(shadow({tilt:0}),5)
assert.ok(shadow({tilt:65,sun:25,az:0})>5)
assert.ok(Math.abs(shadow({center:true,height:14,tilt:0})-70/13)<1e-8)
const pair=project({parallel:true,az:35}).rods
assert.ok(Math.abs(pair[0].shadow-pair[1].shadow)<1e-8)
assert.throws(()=>parsePlan('{}'))
assert.equal(parsePlan(JSON.stringify({tool:'不存在',question:'猜测',observe:'观察',change:'改变'})).tool,'')
for(const lab of labs)if(lab[9])assert.ok(Number.isFinite(lab[9](4)[1]))
assert.equal(matchLab('平行投影的性质')[0],'平行投影')
assert.equal(matchLab('分段函数')[0],'分段函数')
console.log('Index, lab, projection and plan checks passed.')

import {candidates} from '../booklab.js'
{
 const a={name:'因式分解',k:'a',p:10,pages:[10,13]}
 const b={name:'一次函数',k:'b',p:13,pages:[13]}
 assert.equal(candidates([a,b],5,'a').current,undefined)
 assert.equal(candidates([a,b],13,'b').current,b)
 assert.equal(candidates([b,a],13,'a').current,a)
 assert.deepEqual(candidates([b,a],10,'b').here,[a])
}

import {rotate} from '../symmetry.js'
for(const center of [[220,146],[205,146],[235,146]]){
 for(const point of [[273,132],[379,132],[302,40]]){
  const opposite=rotate(point,center,180)
  opposite.forEach((v,i)=>assert.ok(Math.abs((v+point[i])/2-center[i])<1e-8))
 }
}

import {tasks,parseObject} from '../practice.js'
assert.deepEqual(parseObject('x²+5x+6'),{poly:[1,5,6]})
assert.deepEqual(parseObject('2x+3=7'),{eq:[2,4]})
assert.deepEqual(parseObject('3/4'),{fraction:[3,4]})
assert.equal(parseObject('5/0'),undefined)
assert.equal(parseObject('x^3'),undefined)
assert.ok(tasks['一次函数'][1][1]([2,1]))
assert.ok(!tasks['一次函数'][1][1]([1,2]))
for(const v of [[1,1],[2,0],[3,-1]])assert.ok(tasks['一次函数'][2][1](v))
assert.ok(!tasks['四边形'][1][1]([4,5,1],[[5,4,0]]))
assert.ok(tasks['四边形'][1][1]([5,4,1],[[5,4,0]]))

import {localTask} from '../practice.js'
const far={p:126,name:'平行四边形',pages:[126]}
const nearby={p:107,name:'中心对称',pages:[107,110]}
assert.equal(localTask([far,nearby],far,5),undefined)
assert.equal(localTask([far,nearby],far,110),nearby)
assert.equal(localTask([far,nearby],far,126),far)

import {proofOf} from '../space3.js'
import {model} from '../bench3.js'
const concept={refs:[{k:'t',b:{id:'one'}}]}
const evidenceData={practice:{t:{time:1}},reading:{one:{experiments:{}}}}
assert.equal(proofOf(concept,evidenceData).level,0)
evidenceData.reading.one.experiments['["t",1]']={lab:{samples:['a','b']}}
assert.equal(proofOf(concept,evidenceData).level,2)
evidenceData.practice.t.result='pass'
assert.equal(proofOf(concept,evidenceData).level,3)
evidenceData.spaces={t:{checked:true,note:'abc'}}
assert.equal(proofOf(concept,evidenceData).level,4)
assert.equal(proofOf(concept,evidenceData,3).level,5)
evidenceData.practice.t.result='retry'
assert.equal(proofOf(concept,evidenceData,3).retry,true)
assert.equal(model(3,[4,2,3]).rows.at(-1)[1],42)
assert.equal(model(4,[2,1,2]).rows[2][1],5)
assert.equal(model(9,[4,2,180]).rows[2][1],'0, 0')

import {chapters,relations} from '../learning-map.js'
{
 const b={id:'a',outline:[{name:'图形的变换',p:84,depth:0},{name:'练习',p:105,depth:1}]}
 const n={name:'中心对称',refs:[{b,p:107},{b:{id:'b'},p:33,chapter:'变换'}]}
 const rotation={name:'旋转',refs:[{b,p:98}]}
 const groups=chapters([n,rotation],'a')
 assert.deepEqual(groups.map(g=>g.title),['图形的变换'])
 assert.equal(groups[0].rows[0].n,rotation)
 assert.equal(chapters([n],'b')[0].title,'变换')
 const edges=['同页','先修'].map(t=>({from:rotation,to:n,t}))
 assert.deepEqual(relations(n,edges,'a').map(e=>[e.label,e.weak]),[['先修',false],['同页',true]])
 assert.equal(relations(rotation,edges,'a')[0].label,'后续')
 assert.equal(relations(n,edges,'b').length,0)
}
