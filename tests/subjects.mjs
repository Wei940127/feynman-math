import assert from 'node:assert/strict'
import {analyze} from '../extract.js'
import {subjectOf,bridges} from '../subjects.js'
import {proofOf} from '../space3.js'
assert.equal(subjectOf('历史.md'),'历史')
assert.equal(subjectOf('课文','光合作用和叶绿体'),'生物')
assert.equal(subjectOf('其他','一段未知材料'),'通用')
const bio=analyze(['# 植物\n光合作用需要二氧化碳。','## 细胞\n叶绿体是进行光合作用的场所。'],'b','生物.md')
assert.deepEqual(bio.nodes.find(x=>x.name==='光合作用').pages,[1,2])
assert.deepEqual(bio.outline.map(x=>x.depth),[0,1])
const code=analyze(['Chapter 1 Functions\n函数可以返回一个值。'],'c','Python.txt')
assert.equal(code.outline[0].name,'Functions')
assert.equal(code.nodes.find(x=>x.name==='函数').k,'c::函数')
assert.equal(analyze(['# 函数'],'m','数学').nodes[0].k,'函数')
assert(bridges.some(([a,b,t,why])=>a==='正比例函数'&&b==='欧姆定律'&&t==='应用'&&why))
const proof=proofOf({refs:[{b:{id:'b'},k:'光合作用'}]},{reading:{b:{explorations:{'[1,"光合作用"]':{teach:'我的讲解'}}}}})
assert.equal(proof.level,1)
console.log('Subject, outline, bridge and evidence checks passed')