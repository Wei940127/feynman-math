import {termKey} from './extract.js'

// Published page locations in this scan can differ from the contents page.
const sections=[
 ['三角形',9,3,'三角形的三边关系|三角形内角和|三角形的中线与高',23,'全等三角形',27,'三角形全等判定|尺规作图',40,'利用全等三角形测距'],
 ['轴对称',51,3,'轴对称图形|对称轴|轴对称的性质',57,'线段垂直平分线|角平分线|等腰三角形',69,'轴对称设计'],
 ['勾股定理',81,3,'直角三角形|勾股定理的验证',89,'勾股定理逆定理',92,'勾股定理的应用'],
 ['实数',103,0,'无理数',108,'平方根|算术平方根|立方根',119,'用计算器开方',122,'实数的分类|实数的运算'],
 ['位置与坐标',133,2,'有序数对',138,'平面直角坐标系|象限',151,'轴对称与坐标变化'],
 ['一次函数',163,2,'函数|自变量|函数值',167,'正比例函数|一次函数的表达式',178,'一次函数的图象|一次函数的性质',184,'一次函数的应用']
]
export async function knownEdition(file){
 if(file.size!==104385987)return
 const samples=new Blob([file.slice(0,65536),file.slice(-65536)])
 const digest=await crypto.subtle.digest('SHA-256',await samples.arrayBuffer())
 const signature=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
 if(signature!=='bc9928ce64df69496ce726772fa722a8b884cd84e7bf53e81da2b580ffa88607')return
 const id='53a54cd01d06450d3b90b1b6f4d8170817539e4b93a2fc80f6261da5f84a010e'.match(/../g).map(x=>parseInt(x,16)).join('-')
 return {title:file.name,id,count:210,edition:'lu7-2025'}
}
export function editionMap(b){
 const nodes=[],edges=[]
 for(const [chapter,start,g,...items] of sections){
  let p=start
  for(const item of [chapter,...items]){
   if(typeof item==='number'){p=item;continue}
   for(const name of item.split('|')){
    const k=termKey(name,b.id)
    nodes.push({k,name,g,p,pages:[p],kind:'鲁教版 · '+chapter,quote:'本节定位：课本第 '+(p-7)+' 页（PDF 第 '+p+' 页）。打开原文，在“'+chapter+'”中学习“'+name+'”。'})
    if(name!==chapter)edges.push([termKey(chapter,b.id),k,'包含'])
   }
  }
 }
 return {...b,date:Date.now(),nodes,edges,empty:[],recognized:[],errors:[]}
}
