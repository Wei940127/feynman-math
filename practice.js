import {matchLab} from './labs.js?explore=1'
import {formula,coefficients} from './formula.js'
function add(root,tag,text='',run){
 const e=document.createElement(tag)
 e.textContent=text;root.append(e)
 if(run)e.onclick=run
 return e
}
export function parseObject(raw){
 const s=raw.trim().normalize('NFKC').replace(/\s/g,'').replaceAll('−','-')
 const frac=s.match(/^(-?\d{1,2})\/(\d{1,2})$/)
 if(frac&&+frac[2])return {fraction:[+frac[1],+frac[2]]}
 const sides=s.split('=')
 if(sides.length===2&&!/^y/i.test(s)){
  const [l,r]=sides.map(v=>coefficients('y='+v))
  if(l&&r&&!l[0]&&!r[0])return {eq:[l[1]-r[1],r[2]-l[2]]}
 }
 const poly=coefficients(/^y=/i.test(s)?s.toLowerCase():'y='+s)
 if(poly)return {poly}
}
export function objectCard(host,cut,save){
 const panel=add(host,'details');panel.className='objectCard'
 add(panel,'summary','数学对象 · 代入与变形')
 const input=add(panel,'input');input.placeholder='例如 x²+5x+6、2x+3=7、3/4'
 input.value=cut.expression??cut.text??''
 const load=add(panel,'button','分析算式')
 const body=add(panel,'div')
 function show(){
  body.replaceChildren()
  const obj=parseObject(input.value)
  if(!obj){add(body,'p','可输入数字系数的一次或二次式、一元一次方程，或两位数以内的分数。');return}
  if(obj.poly){
   const [a,b,c]=obj.poly
   if(a===1&&[b,c].every(Number.isInteger)){
    for(let j=-100;j<=100;j++)if(j*(b-j)===c){
     const factor=t=>t===0?'x':'(x '+(t>0?'+ ':'− ')+Math.abs(t)+')'
     const detail=add(body,'details')
     add(detail,'summary','找两个数，相乘得 '+c+'，相加得 '+b)
     add(detail,'p','可分解为 '+factor(j)+factor(b-j)+'。展开检查一下。');break
    }
   }
   const chart=add(body,'div');chart.className='mathTool'
   formula(chart,cut.params||[a,b,c,1],values=>{cut.params=values;save()})
   return
  }
  const [a,b]=obj.eq||obj.fraction
  const info=add(body,'p')
  if(obj.eq){
   info.textContent='两边同时减去相同的项，化为 '+Number(a.toFixed(8))+'x = '+Number(b.toFixed(8))
   if(!a){add(body,'p',b?'不论 x 取什么值，等式都不成立。':'任意实数都满足这个等式。');return}
   const x=add(body,'input');x.type='number';x.placeholder='试一个 x 的值'
   const out=add(body,'p')
   x.oninput=()=>{
    const v=x.valueAsNumber
    out.textContent=!Number.isFinite(v)?'':Math.abs(v*a-b)<1e-9?'等式成立。试试能否说明为什么。':'左边 − 右边 ≈ '+Number((v*a-b).toPrecision(6))+'，再调一调。'
   }
  }else{
   const bar=add(body,'div');bar.className='fractionBar'
   const controls=[a,b].map((value,i)=>{
    const row=add(body,'label',i?'分母':'分子'),f=add(row,'input');f.type='range';f.min=i?1:-99;f.max=99;f.value=value;f.oninput=draw;return f
   })
   function draw(){
    const [n,d]=controls.map(e=>+e.value),r=Math.abs(n)%d
    info.textContent=n+' / '+d+' ≈ '+Number((n/d).toPrecision(5))+'　绝对值含 '+Math.floor(Math.abs(n)/d)+' 个整份，余下 '+r+' 格'
    bar.replaceChildren()
    for(let j=0;j<d;j++)add(bar,'i').className=j<r?'filled':''
   }
   draw()
  }
 }
 load.onclick=()=>{cut.expression=input.value;delete cut.params;save();show()}
 if(parseObject(input.value)){panel.open=true;show()}
}
export const tasks={
 '一次函数':[
 ['让直线经过 (1, 3)，且斜率不为零。',([k,b])=>k!==0&&k+b===3,'把 x = 1 代进去，检查 k + b。'],
 ['同时经过 (1, 3) 和 (2, 5)。',([k,b])=>k+b===3&&2*k+b===5,'横坐标增加 1，纵坐标增加了多少？'],
 ['找出三条经过 (1, 2) 的不同直线，每次调好后点验证。',([k,b])=>k!==0&&k+b===2,'换一个非零斜率，再调截距。',3]],
 '四边形':[
 ['做出面积为 24 的平行四边形。',([b,h])=>b*h===24,'底和高相乘是多少？'],
 ['底、高固定，试出三种不同偏移，面积都为 20。',([b,h],samples)=>b*h===20&&samples.every(v=>v[0]===b&&v[1]===h),'保持第一次的底和高，只动偏移。',3]],
 '数轴':[['把点放在 −2 左边 3 个单位处。',([x])=>x===-5,'向左走，数会减小。']],
 '绝对值':[['找到两个到原点距离为 3 的不同位置。',([x])=>Math.abs(x)===3,'试试原点的另一侧。',2]],
 '旋转':[['让图形恰好转半圈。',([x])=>x===180,'一整圈是 360°。']]
}
export function challenge(host,name,rec,save){
 const list=tasks[name]
 if(!list)return
 const box=add(host,'details');box.className='quest'
 const head=add(box,'summary')
 const answers=rec.challenges??=[]
 const goal=add(box,'strong'),log=add(box,'p'),feedback=add(box,'p');feedback.role='status'
 let i=list.findIndex((t,j)=>(answers[j]?.length||0)<(t[3]||1))
 if(i<0)i=0
 const verify=add(box,'button','验证当前图形',()=>{
  const v=Array.from(host.querySelectorAll('.station .knobs input'),x=>+x.value)
  const samples=answers[i]??=[]
  if(!v.length||!list[i][1](v,samples))return feedback.textContent=list[i][2]
  if(samples.some(a=>a.join()===v.join()))return feedback.textContent='这组已经记录，试试新的条件。'
  samples.push(v);save();draw()
  feedback.textContent=verify.disabled?'挑战完成！试着解释为什么成立。':'成立，再找一种。'
 })
 const next=add(box,'button','换个挑战',()=>{i=(i+1)%list.length;draw()})
 next.hidden=list.length===1
 function draw(){
  const samples=answers[i]||[],total=list[i][3]||1
  head.textContent='动手挑战 · 已完成 '+list.filter((t,j)=>answers[j]?.length>=(t[3]||1)).length+' / '+list.length
  goal.textContent=list[i][0];log.textContent='已验证 '+samples.length+' / '+total+'　'+samples.map(v=>'('+v.join(', ')+')').join(' ')
  verify.disabled=samples.length>=total;feedback.textContent=''
 }
 draw()
}
export function today(host,books,data,visit,lab,save,topicHome){
 host.replaceChildren()
 const book=books.find(b=>b.id===data.lastBook)||books.at(-1)
 host.hidden=!book
 if(!book)return
 const date=new Date().toLocaleDateString('sv-SE')
 const done=data.today?.date===date?data.today.done:[]
 const header=add(host,'div'),count=add(header,'small')
 const rows=add(host,'div');rows.className='dayRows'
 const m=data.reading?.[book.id]||{},p=m.page||1
 const active=book.nodes.filter(n=>!n.hidden)
 const n=localTask(active,active.find(n=>n.k===m.activeConcept),p)
 const due=Object.entries(data.practice||{}).filter(([,v])=>v.result==='retry'||v.due<=Date.now()).sort((a,b)=>(a[1].due||0)-(b[1].due||0))
 function row(label,b,page,target,run){
  const key=JSON.stringify([label,b.id,page,target?.k])
  const line=add(rows,'div'),check=add(line,'input');check.type='checkbox';check.checked=done.includes(key)
  check.ariaLabel=label+'标记完成'
  check.onchange=()=>{if(check.checked)done.push(key);else done.splice(done.indexOf(key),1);data.today={date,done};save();progress()}
  const btn=add(line,'button','',run)
  add(btn,'strong',label+' · '+(target?.name||'第 '+page+' 页'))
  add(btn,'small',b.title+'　P'+page+' →')
  if(target&&topicHome)add(line,'button','知识主页',()=>topicHome(b,target,page)).className='dayHome'
 }
 function progress(){count.textContent='今日学习　'+rows.querySelectorAll(':checked').length+' / '+rows.children.length+'　·　完成后打勾'}
 if(!n&&!due.length){host.hidden=true;return}
 for(const [key,v] of due){
  const b=books.find(b=>b.id===v.book),t=b?.nodes.find(x=>x.k===key&&!x.hidden)
  if(t){row(v.result==='retry'?'订正':'复习',b,t.p,t,()=>visit(b,t.p,t));break}
 }
 const t=n
 if(t){
  const page=p
  row(tasks[matchLabName(t)]?'动手挑战':'探索',book,page,t,()=>lab({book,page,node:t,challenge:!!tasks[matchLabName(t)]}))
 }
 if(!rows.children.length)host.hidden=true
 progress()
}
function matchLabName(n){return n.name.includes('中心对称')?null:matchLab(n.name)?.[0]}

export function localTask(nodes,current,p){
 const here=nodes.filter(x=>x.p===p||x.pages?.includes(p))
 return here.includes(current)?current:here.find(x=>tasks[matchLabName(x)])||here[0]
}
