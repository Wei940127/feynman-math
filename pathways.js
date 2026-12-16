import {inquiry} from './inquiry.js?next=1'
import {matchLab} from './labs.js?explore=1'
function add(parent,tag,text,run){
 const e=document.createElement(tag);e.textContent=text;parent.append(e);if(run)e.onclick=run;return e
}
const date=t=>new Date(t).toLocaleDateString('zh-CN')
export function schedule(old,ok,now=Date.now()){
 if(!ok)return {round:0,due:now}
 if(old.due>now&&old.result==='pass')return {round:old.round||1,due:old.due}
 const days=[1,3,7,14,30],i=Math.min(old.round||0,days.length-1)
 const due=new Date(now);due.setDate(due.getDate()+days[i]);due.setHours(0,0,0,0)
 return {round:i+1,due:due.getTime()}
}
const probes=[
 [/一次函数|分段函数|正比例函数/,'先查代入。x = 2 时，3x 等于几？',6,'代数式','注意 3x 表示乘法。','检查是否把固定量和变化量分开了。'],
 [/勾股|平方根|二次函数/,'先查平方。3² + 4² 等于几？',25,'乘方','分别求平方，再相加。','检查题目求的是长度还是平方值。'],
 [/绝对值|相反数|有理数|温度/,'从 −2 向右走 1 格，每格 1 个单位，到几？',-1,'数轴','往右是加，先从原点向左找到 −2。','区分点的位置、方向和距离。'],
 [/三角形|角度|角平分线/,'一个平角是多少度？',180,'角度测量','把两条方向相反的射线画在同一直线上。','回到图中找出已经知道的角。'],
 [/方程|因式分解|代数式/,'3 × □ = 12，方框里填几？',4,'代数式','试着把 12 平均分成 3 份。','把答案代回原式检查两边。'],
 [/概率|频率|平均数/,'6 个苹果平分成 3 份，每份几个？',2,'平均数','先确认总量与份数。','检查分母是否选对。'],
 [/投影/,'把两个端点都平移 3 米，原长 5 米的线段现在长几米？',5,'平移','两个点同向等距移动，距离保持不变。','两个端点到投影面的距离相同吗？']
]
export function diagnoseTrial(host,n,d,key,tip,lab){
 const box=add(host,'div','');box.className='probe'
 const probe=probes.find(t=>t[0].test(n.name))
 if(!probe){
  add(box,'p','先判断这次卡在哪里，再做一道同类题。')
  for(const v of ['没读懂条件','算错了','不清楚原理'])add(box,'button',v,()=>{
   d.log(key,{cause:'自评 · '+v,advice:tip})
   box.textContent='已记录「'+v+'」。'+tip
  })
  return
 }
 const [,q,a,topic,hint,pass]=probe
 add(box,'strong','先查一步 · 不计分');add(box,'p',q)
 const input=add(box,'input','');input.placeholder='填数字';input.inputMode='text'
 add(box,'button','检查基础',()=>{
  const v=input.value.trim().normalize('NFKC').replace('−','-')
  if(!v||!Number.isFinite(Number(v)))return input.focus()
  const ok=Number(v)===a
  const cause=ok?'基础小题已答对':'建议先复习「'+topic+'」',advice=ok?pass:hint
  box.replaceChildren();add(box,'strong',cause);add(box,'p',advice)
  d.log(key,{cause,advice})
  add(box,'button',ok?'回实验核对':'试试「'+topic+'」',()=>{
   const parent=host.closest('.workshop')
   parent.querySelector('.workTabs button').click()
   const select=parent.querySelector('.inquiry select')
   select.value=(ok?lab:matchLab(topic))?.[0]||lab[0];select.onchange()
   select.scrollIntoView({block:'center'})
  })
 })
}
function openDialog(title){
 const dialog=document.createElement('dialog');dialog.className='portfolio'
 const bar=add(dialog,'div','');bar.className='folioBar'
 add(bar,'h2',title);add(bar,'button','关闭 ×',()=>dialog.close())
 document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal()
 return dialog
}
export function paths(books,data,save,visit){
 const host=document.getElementById('paths');host.replaceChildren()
 const index=new Map()
 for(const b of books)for(const n of b.nodes)if(!n.hidden){
  const obj=index.get(n.k)||{n,b,experiments:[],ev:data.practice?.[n.k]||{}}
  if(obj.ev.book===b.id){obj.b=b;obj.n=n}
  index.set(n.k,obj)
 }
 for(const b of books)for(const [key,batch] of Object.entries(data.reading?.[b.id]?.experiments||{})){
  const [k,p]=JSON.parse(key)
  for(const [tool,r] of Object.entries(batch))if(r.samples?.length||r.summary||r.prediction)index.get(k)?.experiments.push({tool,p,r,b})
 }
 const rows=[...index.values()].filter(x=>x.ev.time||x.experiments.length)
 const due=rows.filter(x=>x.ev.due<=Date.now()||x.ev.result==='retry').sort((a,b)=>(a.ev.due||0)-(b.ev.due||0))
 const label=({n,ev})=>n.name+' · '+(ev.result==='retry'?'待订正':ev.due?'复习日 '+date(ev.due):'继续探索')
 if(due.length)add(host,'button','今天回顾 '+due.length+' 项　'+due[0].n.name+' →',()=>visit(due[0].b,due[0].n))
 add(host,'button','学习档案 · '+rows.length,()=>{
  const dialog=openDialog('我的学习档案')
  add(dialog,'p','根据知识卡验证题安排回顾。答错可立即订正，按期答对后逐步延长间隔。')
  if(!rows.length)add(dialog,'p','在知识卡记录一次实验、讲解或验证后，可以在这里回顾。')
  for(const row of [...due,...rows.filter(x=>!due.includes(x)).sort((a,b)=>(b.ev.time||0)-(a.ev.time||0))]){
   const {n,b,ev,experiments}=row,detail=add(dialog,'details','')
   add(detail,'summary',label(row))
   if(ev.cause)add(detail,'p',ev.cause+' · '+ev.advice)
   for(const {b:source,p,tool,r} of experiments){
    add(detail,'strong',tool+' · '+source.title+' P'+p)
    add(detail,'p',[r.prediction,...r.samples,r.verdict,r.summary].filter(Boolean).join('\n'))
   }
   for(const [i,v] of (ev.versions||[]).entries())add(detail,'p','讲解 '+(i+1)+' · '+date(v.time)+'\n'+v.story+'\n'+v.comment)
   if(ev.story&&ev.story!==ev.versions?.at(-1)?.story)add(detail,'p','我的讲解草稿\n'+ev.story)
   for(const t of ev.trials||[])add(detail,'p',(t.ok?'✓ ':'待订正记录 · ')+t.task+'　我的回答 '+t.response)
   add(detail,'button','回到课本 →',()=>{dialog.close();visit(b,n)})
  }
 })
 add(host,'button','自由实验室 ↗',()=>{
  const dialog=openDialog('自由实验室')
  const space=data.sandbox??={left:{},right:{}}
  const question=add(dialog,'input','');question.placeholder='今天想研究什么？';question.value=space.question||''
  question.oninput=()=>{space.question=question.value;save()}
  const pair=add(dialog,'div','');pair.className='pair'
  for(const key of ['left','right']){
   const block=add(pair,'div','');block.className='workArea'
   const notes=space[key],lab=notes.tool==='教材对照实验'?null:matchLab(notes.tool||'一次函数')
   inquiry(block,{name:'我的问题',lab,notes,save})
   const select=block.querySelector('select')
   select.addEventListener('change',()=>{notes.tool=select.value;save()})
  }
 })
}
