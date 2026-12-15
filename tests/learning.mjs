import assert from 'node:assert/strict'
import {analyze} from '../extract.js'
import {labs,matchLab} from '../labs.js'
import {diagnose} from '../workshop.js'
const sample=['前言\n绝对值','第一章\n数与运算\n1 绝对值\n数轴上的点到原点的距离叫做绝对值。','2 相反数\n3 判断正误：']
const index=analyze(sample,'one')
assert.equal(index.nodes.find(n=>n.name==='绝对值').p,2)
assert.deepEqual(index.outline.map(n=>n.name),['数与运算','绝对值','相反数'])
assert.equal(index.nodes.find(n=>n.name==='相反数').chapter,'数与运算')
assert.equal(analyze(sample,'two').nodes.find(n=>n.name==='绝对值').k,'绝对值')
assert.match(diagnose('去掉负号',matchLab('绝对值')),/距离/)
assert.match(diagnose('适用于所有三角形',matchLab('勾股定理')),/等边/)
assert.equal(labs.length,11)
for(const lab of labs){
 if(!lab[8])continue
 for(const bound of [1,2,3]){
  const args=lab[7].map(s=>s[bound])
  const [svg,report]=lab[8](...args)
  assert.doesNotMatch(svg+report,/NaN|Infinity/)
 }
}
console.log('Index, lab and explanation checks passed.')
