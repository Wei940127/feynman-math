import {subjectOf} from './subjects.js'
import {isPdf,mountShot} from './shot.js?next=1'
import {pad} from './pad.js'
import {matchLab} from './labs.js?explore=1'
import {bench} from './bench3.js'

function el(parent,tag,text='',run){
 const e=document.createElement(tag)
 e.textContent=text;parent.append(e)
 if(run)e.onclick=run
 return e
}
function panel(title){
 const d=el(document.body,'dialog');d.className='portfolio v3'
 const bar=el(d,'div');bar.className='folioBar'
 el(bar,'h2',title);el(bar,'button','返回 ×',()=>d.close())
 d.onclose=()=>d.remove();d.showModal()
 return d
}
export const levels=['未接触','有观察记录','已探索','基础已验证','已讲解并自查','迁移通过']
export function proofOf(n,data,course=0){
 const tests=[],labs=[],ideas=[];let hasNotes=false
 for(const r of n.refs){
  const v=data.practice?.[r.k],a=data.spaces?.[r.k]
  if(v&&!tests.includes(v))tests.push(v)
  if(a&&!ideas.includes(a))ideas.push(a)
  const m=data.reading?.[r.b.id]
  if(Object.entries(m?.explorations||{}).some(([id,item])=>id.endsWith(','+JSON.stringify(r.k)+']')&&Object.values(item).some(t=>typeof t==='string'&&t.trim())))hasNotes=true
  for(const [id,batch] of Object.entries(m?.experiments||{})){
   const [key,p]=JSON.parse(id)
   if(key!==r.k)continue
   for(const [tool,x] of Object.entries(batch))if(x.samples?.length||x.summary||x.verified||x.shots?.length||x.challenges?.some(s=>s?.length))labs.push({tool,x,p,r})
  }
 }
 tests.sort((a,b)=>b.time-a.time)
 const retry=tests[0]?.result==='retry'
 const observed=hasNotes||course>0||tests.some(t=>t.story||t.attempts)||labs.length>0||ideas.some(v=>v.note?.trim())
 const explored=labs.some(({x})=>x.verified||new Set(x.samples).size>=2||x.challenges?.some(s=>s?.length))
 const passed=tests[0]?.result==='pass'
 const told=ideas.some(v=>v.checked&&v.note?.trim())||course>=2
 const level=course===3&&!retry?5:passed&&!retry?told?4:3:explored?2:observed?1:0
 return {level,tests,labs,retry,ideas,observed,explored,passed,told}
}
const criteria=[
 ['学习目的','学生能说出要解决的问题吗？'],['前置知识','能检查并补学先修知识吗？'],['现实情境','有能解释概念的真实例子吗？'],['直观展示','有可读的图形或模型吗？'],['自由探索','允许自己改变条件吗？'],['数学规律','能引导学生归纳关系吗？'],['反例验证','能检验适用边界吗？'],['独立练习','有不同难度和反馈吗？'],['费曼讲解','能用自己的话解释并修订吗？'],['迁移应用','有陌生情境检验吗？']
]
function quality(parent,r,c){
 const record=(c.data.audits??={})[JSON.stringify([r.b.id,r.k])]??={}
 const block=el(parent,'details'),summary=el(block,'summary')
 function count(){summary.textContent='教材开发 · 教学质量验收　'+criteria.filter(([k])=>record[k]==='通过').length+' / 10 通过'}
 count()
 el(block,'p','人工评审，按教材来源单独保存。未检查的内容保持待验，不计入学生等级。')
 for(const [k,q] of criteria){
  const line=el(block,'label',k+' · '+q),s=el(line,'select')
  for(const v of ['待验','需改进','通过'])s.add(new Option(v,v))
  s.value=record[k]||'待验';s.onchange=()=>{record[k]=s.value;count();c.save()}
 }
 const area=el(block,'textarea');area.placeholder='记录验收依据、页码与需要补充的内容';area.value=record.reason||''
 area.oninput=()=>{record.reason=area.value;c.save()}
 el(block,'button','导出验收单',()=>{
  const a=document.createElement('a')
  const text=['# '+r.name,r.b.title+' · P'+r.p,...criteria.map(([k,q])=>'- '+k+'（'+(record[k]||'待验')+'） '+q),record.reason||''].join('\n\n')
  a.href=URL.createObjectURL(new Blob([text],{type:'text/markdown'}));a.download='教学验收.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 })
}
export function space(c,n,ref,page){
 const dlg=panel(n.name+' · 知识主页'),body=el(dlg,'div')
 function draw(r,p){
  body.replaceChildren()
  const info=proofOf(n,c.data,c.course(n)),m=c.data.reading?.[r.b.id]||{}
  const a=(c.data.spaces??={})[n.k]??={}
  const math=(m.subject||r.b.subject||subjectOf(r.b.title))==='数学'
  const lab=math&&matchLab(n.name)
  const title=el(body,'div');title.className='vHero'
  el(title,'strong','L'+info.level+' · '+levels[info.level]+(info.retry?'　上次验证需订正':''))
  el(title,'p',n.name.includes('中心对称')?'把图形绕一点转半圈，怎样找到它的对应点？':lab?.[2]||'找一个能说明「'+n.name+'」的例子。它成立需要什么条件？')
  const ladder=el(title,'details')
  el(ladder,'summary','查看学习证据 · '+info.labs.length+' 条实验记录')
  for(const [ok,t] of [[info.observed,'观察或学习记录'],[info.explored,'不同条件的两次记录或挑战验证'],[info.passed,'最近一次知识卡验证通过'],[info.told,'讲解自查或配套课讲解'],[c.course(n)===3,'配套课程迁移验证']])el(ladder,'p',(ok?'✓ ':'○ ')+t)
  el(ladder,'small','L4 需要验证通过及讲解自查。L5 仅来自配套课程迁移题。等级显示已有证据，不等于教师评定。')
  const grid=el(body,'div');grid.className='vGrid'
  const left=el(grid,'section'),right=el(grid,'section')
  el(left,'h3','教材出处')
  const choose=el(left,'select');choose.ariaLabel='选择教材出处'
  n.refs.forEach((x,i)=>choose.add(new Option(x.b.title+' · P'+(x===r?p:x.p),String(i))))
  choose.selectedIndex=n.refs.indexOf(r)
  choose.onchange=()=>{const next=n.refs[choose.selectedIndex];draw(next,next.p)}
  const image=el(left,'div');image.className='sourcePreview'
  if(isPdf(r))mountShot(image,{...r,p},c.parse,true)
  else el(image,'p',r.quote||'打开教材查看原文。')
  el(left,'button','回到课本 P'+p,()=>{dlg.close();c.open(r.b,p,r)})
  if(math)el(left,'button','做实验',()=>c.lab({book:r.b,node:r,page:p}))
  if(math)el(left,'button','数学工作台',()=>bench(n.name))
  const notes=m.explorations?.[JSON.stringify([p,r.k])]
  if(notes)for(const [k,label] of Object.entries({first:'初读',compare:'探索',test:'自测',teach:'讲解',apply:'迁移'})){
   if(notes[k]?.trim())el(left,'p',label+' · '+notes[k])
  }
  left.append(image)
  el(right,'h3','用自己的话讲')
  const field=el(right,'textarea');field.rows=5;field.placeholder='这个概念是什么意思？举一个例子，再试一个反例。';field.value=a.note||''
  const label=el(right,'label','我已核对定义、例子和适用条件')
  const check=el(label,'input');check.type='checkbox';check.checked=!!a.checked;check.disabled=!field.value.trim()
  field.oninput=()=>{a.note=field.value;a.checked=check.checked=false;check.disabled=!a.note.trim();c.save()}
  check.onchange=()=>{a.checked=check.checked;c.save();draw(r,p)}
  el(right,'button','保存并更新证据',()=>{c.save();draw(r,p)})
  el(right,'button','打开专属草稿',()=>c.paper(r.b,p,n))
  el(right,'h3','知识联系')
  const near=c.edges.filter(e=>e.from===n||e.to===n)
  if(!near.length)el(right,'small','尚无已记录的联系。')
  for(const e of near){
   const other=e.from===n?e.to:e.from
   el(right,'button',(e.t==='先修'?(e.to===n?'先学':'后续'):e.t)+' · '+other.name,()=>{dlg.close();space(c,other)})
  }
  const logs=el(body,'details')
  el(logs,'summary','实验、讲解、错题与同页笔记')
  for(const {tool,x,p,r} of info.labs){
   el(logs,'p',[r.b.title+' P'+p,tool,...(x.samples||[]),x.summary].filter(Boolean).join(' · '))
   for(const shot of x.shots||[])if(shot.url?.startsWith('data:image/svg+xml')){
    const img=el(logs,'img');img.src=shot.url;img.alt='快照 · '+shot.label;img.width=220
   }
  }
  for(const v of info.tests){
   if(v.story)el(logs,'p',v.story)
   for(const t of v.trials||[])el(logs,'p',(t.ok?'✓ ':'待回顾 ')+t.task+'　我的回答 '+t.response)
  }
  for(const idea of info.ideas)if(idea!==a&&idea.note)el(logs,'p',idea.note)
  for(const row of c.notes())if(row.key==='zhiye:1:'+r.b.id+':'+p)el(logs,'p',[row.topic,...row.answers].join(' '))
  if(m.notes?.[p])el(logs,'p',m.notes[p])
  for(const entry of m.pads?.[p]||[])el(logs,'button','同页草稿 · '+entry.title,()=>pad(m,p,c.save,null,entry.title,entry.key))
  if(logs.children.length===1)el(logs,'p','还没有学习记录。先观察课本中的例子。')
  quality(body,r,c)
 }
 const r=ref||n.refs.find(x=>x.b.id===c.data.lastBook)||n.refs[0]
 draw(r,page||r.p)
}
export function mapRows(area,view,scope,c,filter){
 const list=el(area,'div');list.className='vList'
 const allowed=new Set(scope)
 function row(n,r,extra=''){
  const button=el(list,'button',n.name,()=>space(c,n,r))
  el(button,'small',extra)
 }
 if(view==='books'){
  for(const b of c.books.filter(x=>!filter||x.id===filter)){
   const sources=scope.flatMap(n=>n.refs.filter(r=>r.b===b).map(r=>({n,r}))).sort((a,b)=>a.r.p-b.r.p)
   if(!sources.length)continue
   el(list,'h3',b.title)
   for(const {n,r} of sources)row(n,r,[r.chapter,r.section,'P'+r.p].filter(Boolean).join(' · '))
  }
 }else if(view==='route'){
  const seen=new Set()
  function visit(n){
   if(seen.has(n))return
   seen.add(n)
   const before=c.edges.filter(e=>e.to===n&&e.t==='先修').map(e=>e.from)
   before.filter(x=>allowed.has(x)).forEach(visit)
   row(n,null,before.length?'先修 · '+before.map(x=>x.name).join('、'):'按教材顺序参考')
  }
  el(list,'small','先排列已知先修关系，其余按来源页码排列。')
  scope.slice().sort((a,b)=>a.refs[0].p-b.refs[0].p).forEach(visit)
 }else if(view==='mastery'){
  const rows=scope.map(n=>[n,proofOf(n,c.data,c.course(n))])
  levels.forEach((name,i)=>{
   const group=rows.filter(([,info])=>info.level===i)
   if(group.length)el(list,'h3','L'+i+' · '+name+'　'+group.length)
   for(const [n,v] of group)row(n,null,v.retry?'待订正':v.labs.length+' 条实验记录')
  })
 }else{
  for(const {from,to,t,why} of c.edges){
   if(!why||!allowed.has(from)&&!allowed.has(to))continue
   const a=from.refs.find(x=>to.refs.some(y=>y.b!==x.b))
   if(!a)continue
   const b=to.refs.find(x=>x.b!==a.b)
   const box=el(list,'section');box.className='bridgeCard'
   el(box,'strong',from.name+' · '+t+' · '+to.name)
   el(box,'p','内置关联提示 · '+why)
   for(const [n,r] of [[from,a],[to,b]])el(box,'button',n.name+' · '+r.b.title+' P'+r.p,()=>c.open(r.b,r.p,r.b.nodes.find(x=>x.k===r.k)))
  }
  for(const n of scope){
   const titles=[...new Set(n.refs.map(r=>r.b))]
   if(titles.length>1)row(n,null,titles.map(b=>b.title).join(' / '))
  }
  if(!list.children.length)el(list,'p','还没有共同知识点。添加另一本教材，或在地图中核对同名概念。')
 }
}
export function pads(c){
 const dlg=panel('草稿库'),input=el(dlg,'input'),list=el(dlg,'div')
 input.placeholder='搜索书名、题目或输入过的算式'
 function draw(){
  list.replaceChildren()
  const all=c.books.flatMap(b=>Object.entries(c.data.reading?.[b.id]?.pads||{}).flatMap(([p,items])=>items.map(item=>({b,p,item}))))
  for(const {b,p,item} of all.sort((a,b)=>(b.item.time||0)-(a.item.time||0))){
   if(![b.title,item.title,...item.ops.map(x=>x.text)].join(' ').toLowerCase().includes(input.value.trim().toLowerCase()))continue
   const row=el(list,'section')
   el(row,'strong',item.title+' · P'+p);el(row,'p',b.title)
   el(row,'button','继续演算',()=>pad(c.data.reading[b.id],+p,c.save,null,item.title,item.key))
   el(row,'button','回到原页',()=>{dlg.close();c.open(b,+p)})
   const n=c.nodes.find(n=>item.key==='topic:'+n.k||n.refs.some(r=>r.b===b&&('topic:'+r.k===item.key||r.name===item.title&&r.pages.includes(+p))))
   if(n)el(row,'button',n.name+' · 知识主页',()=>{dlg.close();space(c,n)})
  }
  if(!list.children.length)el(list,'p','没有匹配的草稿。在课本中打开草稿纸试试。')
 }
 input.oninput=draw;draw()
}
export function results(host,q,c,close){
 const hit=(...s)=>s.join(' ').toLowerCase().includes(q)
 function link(label,detail,fn){
  const b=el(host,'button',label,()=>{close();fn()});el(b,'small',detail)
 }
 for(const n of c.nodes.filter(n=>hit(n.name,c.data.spaces?.[n.k]?.note,...n.refs.flatMap(r=>{const v=c.data.practice?.[r.k];return [v?.story,...(v?.trials||[]).filter(t=>!t.ok).map(t=>t.task)]}))).slice(0,12)){
  link('知识主页 · '+n.name,n.refs.length+' 处来源',()=>space(c,n))
  const source=n.refs.find(r=>r.b.id===c.data.lastBook)||n.refs[0]
  if((c.data.reading?.[source.b.id]?.subject||source.b.subject||subjectOf(source.b.title))==="数学"&&matchLab(n.name))link('实验 · '+n.name,source.b.title,()=>c.lab({book:source.b,page:source.p,node:source}))
  for(const r of n.refs.slice(0,4)){
   link('原文 · P'+r.p,r.b.title,()=>c.open(r.b,r.p,r))
   if(c.data.practice?.[r.k]?.trials?.some(t=>!t.ok))link('错题 · '+n.name,'查看验证记录',()=>space(c,n,r))
  }
 }
 const notes=c.notes()
 for(const b of c.books){
  for(const [id,entry] of Object.entries(c.data.reading?.[b.id]?.explorations||{})){
   if(!hit(...Object.values(entry)))continue
   let pair
   try{pair=JSON.parse(id)}catch{continue}
   if(!Array.isArray(pair))continue
   const [p,k]=pair,n=b.nodes.find(x=>x.k===k&&!x.hidden)
   if(n)link('探索笔记 · '+n.name,b.title+' P'+p,()=>c.open(b,p,n))
  }
  if(hit(b.title))link('教材',b.title,()=>c.open(b))
  const m=c.data.reading?.[b.id]||{}
  for(const [p,txt] of Object.entries(m.notes||{}))if(hit(txt))link('批注 · P'+p,txt.slice(0,56),()=>c.open(b,+p))
  for(const v of notes)if(v.key.startsWith('zhiye:1:'+b.id+':')&&hit(v.topic,...v.answers))link('笔记 · '+v.topic,b.title+' P'+v.num,()=>c.open(b,v.num,null,'writing'))
  for(const [p,entries] of Object.entries(m.pads||{}))for(const item of entries)if(hit(item.title,...item.ops.map(x=>x.text)))link('草稿 · '+item.title,b.title+' P'+p,()=>pad(m,+p,c.save,null,item.title,item.key))
 }
}
