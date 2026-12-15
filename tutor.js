// 本地问答：由课程语料构造字符与相邻字向量，按 TF-IDF 余弦相似度检索。
// 数值问题单独计算，避免把相似例题的数字当作答案。
import {lessons} from './unit.js'
const library=[
 [0,'零是正数还是负数 0算什么 零是什么','0 既不是正数，也不是负数，但属于整数。想想 0 ℃，它把零上和零下分开。'],
 [1,'零是不是有理数 0属于哪一类','0 是整数，也是有理数，可以写成 0/1。'],
 [1,'小数分数循环小数百分数为什么是有理数','能写成两个整数之比，分母不为零，就属于有理数。比如 0.25＝25/100＝1/4。'],
 [2,'为什么要有单位长度 怎么读刻度','如果只知道向右 2 格，还不知道每格是多少。先找两个已知刻度，用它们的差除以间隔数。'],
 [3,'相反数和绝对值有什么区别','相反数是关于原点对称的另一个位置，绝对值是距离。试试 3，它的相反数是 −3，绝对值是 3。'],
 [3,'0有相反数吗 零的相反数','有。把数轴沿原点对折，0 和自己重合，0 的相反数就是 0。'],
 [4,'绝对值一定正数吗 绝对值可以是负数吗','距离不会为负，也可能是 0。比如 |0|＝0，所以绝对值是非负数。'],
 [5,'负数为什么越大反而越小 负数怎么比较','把两个负数放到 0 左边。离 0 更远的那个更靠左，所以更小。试试 −10 和 −1，哪个温度更低？']
]
lessons.forEach((l,i)=>{
 for(const [q,a] of [[l.name+'怎么理解 什么是'+l.name,l.teach],[l.story,l.alt],[l.trap,l.trap],[l.pre[0],l.pre[3]],[l.hard[0],l.hard[3]]])library.push([i,q,a])
})
function features(t){
 const s=t.normalize('NFKC').replace(/[^\u4e00-\u9fff0-9]/g,'')
 return new Set([...s,...Array.from(s.slice(1),(_,k)=>s.slice(k,k+2))])
}
const sets=library.map(x=>features(x[1]))
const weight=new Map()
for(const f of sets)for(const w of f)weight.set(w,1+(weight.get(w)||0))
function size(f){return [...f].reduce((v,w)=>v+Math.log(1+sets.length/(weight.get(w)||1))**2,0)}
const lengths=sets.map(size)
export function localAnswer(t,i){
 const l=lessons[i]
 const str=t.normalize('NFKC').replaceAll('−','-')
 const nums=(str.match(/[+-]?\d+(?:\.\d+)?/g)||[]).map(Number)
 if(nums.length===1&&!/[\/分之%]|相反数.*绝对值|绝对值.*相反数/.test(str)){
 const x=nums[0]
 if(/绝对值|\|.*\|/.test(t)&&!/[=等]/.test(t))return x+' 离原点 '+Math.abs(x)+' 个单位，所以 |'+x+'|＝'+Math.abs(x)+'。换到原点另一侧，距离会变吗？'
 if(t.includes('相反数')&&!/[=等]/.test(t))return x+' 的相反数是 '+(-x)+'。把数轴沿原点对折，两点重合。'
 }
 if(nums.length===2&&/比|大|小|高|低/.test(t)&&!/[\/分之%]/.test(str)){
 const [x,y]=nums
 return x===y?'两个数表示同一个位置，所以相等。':Math.max(x,y)+' 在 '+Math.min(x,y)+' 右边，所以 '+Math.max(x,y)+' 更大。试着在纸上标出它们。'
 }
 const f=features(t)
 let best=-1,score=0
 sets.forEach((v,j)=>{
 const sim=size(new Set([...f].filter(w=>v.has(w))))/Math.sqrt(size(f)*lengths[j])+(library[j][0]===i?.05:0)
 if(sim>score){score=sim;best=j}
 })
 if(score<.18||best<0)return '我还没匹配到这个问题。可以试着问“什么是'+l.name+'”，也可以先看例子。'+l.alt
 return '相关讲解 · '+lessons[library[best][0]].name+'\n'+library[best][2]
}
