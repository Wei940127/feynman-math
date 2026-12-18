import {wordBoxes} from './wordgrid.js'
import {wordCard,wordTools} from './wordcard.js?study=1'
import {subjectBar,explore} from './explore.js'
import {readerUI,assistant} from './zy2.js?all=3'
import {runTool} from './finder.js?zy=3'
import {pad} from './pad.js'
import {objectCard} from './practice.js?zy=3'
import {desk} from './desk.js?zy=3'
import {selectArea,formulaLab} from './selection.js?next=1'
import {workshop} from './workshop.js?all=3'
const $=id=>document.getElementById(id)
function make(parent,tag,text='',cls='',action){
 const el=document.createElement(tag)
 el.textContent=text;el.className=cls;parent.append(el)
 if(action)el.onclick=action
 return el
}
function locate({items,view},word){
 const chars=[],letters=[]
 for(const item of items){
  const s=item.str.replace(/\s/g,'')
  if(!s)continue
  const [x,y]=view.convertToViewportPoint(item.transform[4],item.transform[5])
  const w=item.width*view.scale/s.length,h=item.height*view.scale
  for(let j=0;j<s.length;j++){
   letters.push(s[j]);chars.push({x:x+j*w,y,w,h})
  }
 }
 const txt=letters.join(''),key=word.replace(/\s/g,'')
 const boxes=[]
 for(let i=0;key&&(i=txt.indexOf(key,i))>=0;i+=key.length){
  const a=chars[i],z=chars[i+key.length-1]
  if(Math.abs(a.y-z.y)>a.h||z.x<a.x||!a.h)continue
  boxes.push([a.x/view.width,(a.y-a.h)/view.height,(z.x+z.w-a.x)/view.width,a.h*1.24/view.height])
 }
 return boxes
}
export function spread(book,p,layout,page,message,str){
 const d=book.desk,{memo}=d,ink=$('ink'),sheet=$('sheet'),pen=$('pen'),rail=$('collection'),coach=document.querySelector('.coach')
 if(memo.page!==p)delete memo.activeConcept
 memo.page=p;d.save()
 const all=d.list().sort((a,b)=>a.p-b.p)
 const here=all.filter(n=>n.p===p||n.pages.includes(p))
 const cuts=memo.clips.filter(c=>c.p===p)
 let mode=d.mode||'本页',selected=d.pending,drag
 d.pending=null
 function tab(notes){
  rail.hidden=notes;coach.hidden=!notes
  $('writing').classList.toggle('current',notes);$('concepts').classList.toggle('current',!notes)
  $('paper').hidden=notes&&$('tabs').children[1].classList.contains('on');$('closed').hidden=!$('paper').hidden
 }
 $('writing').onclick=()=>tab(true);$('concepts').onclick=()=>tab(false);tab(false)
 rail.replaceChildren()
 const top=make(rail,'div','','railTop')
 subjectBar(top,d,()=>{d.pending=selected;spread(book,p,layout,page,message,str)})
 const general=d.subject!=='数学'
 $('courseLink').hidden=general
 const article=document.querySelector('#paper article')
 const capture=make(top,'button','选中文字后加入探索','captureText')
 capture.hidden=!!layout
 let snippet=''
 article.onmouseup=()=>{const sel=getSelection();snippet=article.contains(sel.anchorNode)?sel.toString().trim().slice(0,400):''}
 capture.onpointerdown=e=>e.preventDefault()
 capture.onclick=async()=>{
  const sel=getSelection()
  const t=(article.contains(sel.anchorNode)?sel.toString().trim():'')||snippet
  if(!t)return message('请先在左侧课文中选中一段文字。')
  const n=await d.add(t.slice(0,32),p,t)
  if(!n.quote)n.quote=t.slice(0,400)
  d.pending={n};spread(book,p,layout,page,message,str)
 }
 const search=make(top,'input');search.placeholder=d.vocabulary?'搜索单词或释义 · '+all.filter(x=>x.entries).length+' 词':'在全书中找知识点';search.type='search';search.setAttribute('aria-label',search.placeholder)
 if(d.vocabulary)wordTools(top,d,all,choose)
 const filters=make(top,'div','','filters'),body=make(rail,'div','','terms')
 $('scratch').disabled=false
 $('scratch').onclick=()=>pad(memo,p,d.save)
 $('pageLab').disabled=false
 $('pageLab').textContent=d.vocabulary?'学习单词':general?'探索本页':'做实验'
 $('pageLab').onclick=()=>{
  if(!general)return d.launch(p,selected?.n,selected?.cut)
  if(!selected&&here.length)choose(here[0])
  if(!selected)return message('请先选中原文或框选页面，添加知识点。')
  body.querySelector('.xTabs button:nth-child(2)')?.click()
  body.querySelector('.xTabs')?.scrollIntoView({block:'nearest'})
 }
 const find=c=>all.find(n=>n.k===c.k)
 function choose(n,cut){
  const dest=cut?.p||(here.includes(n)?p:n.p)
  if(dest!==p){d.pending={n,cut};page(dest);return}
  d.reveal?.();$('reader').classList.add('railOpen');selected={n,cut};tab(false);draw();body.scrollTop=0
  const active=ink.querySelector('.cut.picked')||ink.querySelector('.picked')
  if(active){
   const a=active.getBoundingClientRect(),r=$('paper').getBoundingClientRect()
   $('paper').scrollBy({top:a.top-r.top-r.height*.35,left:a.left-r.left+(a.width-r.width)/2})
  }
 }
 function mark(box,cls,action){
  const m=make(ink,action?'button':'div','',cls,action)
  ;['left','top','width','height'].forEach((k,j)=>m.style[k]=box[j]*100+'%')
  return m
 }
 const matches=new Map()
 const boxesByWord=layout&&d.vocabulary?wordBoxes(layout):null
 if(layout)for(const n of here)matches.set(n,boxesByWord?.get(n.name)||locate(layout,n.name))
 function draw(){
  rail.classList.toggle('inspecting',!!selected);body.replaceChildren();ink.replaceChildren();filters.replaceChildren()
  for(const [key,total] of [['本页',here.length],['全书',all.length],['摘录',memo.clips.length],['目录',d.outline.length]]){
   make(filters,'button',key+' '+total,mode===key?'sel':'',()=>{search.value='';mode=d.mode=key;selected=null;draw()})
  }
  const n=selected?.n
  if(n&&memo.activeConcept!==n.k){memo.activeConcept=n.k;d.save()}
  for(const [item,boxes] of matches)for(const box of boxes){
   mark(box,item===n&&!selected.cut?'picked':'termHit',()=>choose(item)).title=item.name
  }
  for(const cut of cuts){
   const target=mark(cut.box,cut===selected?.cut?'cut picked':'cut',()=>choose(find(cut),cut))
   target.title=cut.name
   if(cut.color&&cut!==selected?.cut)target.style.background=cut.color+'66'
  }
  if(selected){
   const cut=selected.cut,card=make(body,'div','','play')
   make(card,'button','×','dismiss',()=>{selected=null;draw()}).ariaLabel='收起卡片'
   make(card,'small',cut?'我的摘录 · 第 '+p+' 页':'第 '+p+' 页 · '+(matches.get(n)?.length?'已定位原文':'按页定位'))
   make(card,'h2',n?.name||cut.name)
   const box=cut?.box||matches.get(n)?.[0]
   if(box&&layout){
    const src=sheet.querySelector('canvas'),preview=cut?card:make(card,'details')
    if(!cut)make(preview,'summary','查看原文截图')
    const c=make(preview,'canvas')
    const [x,y,w,h]=box
    const left=cut?x:0,up=cut?y:Math.max(0,y-.035)
    c.width=src.width*(cut?w:1);c.height=src.height*Math.min(1-up,cut?h:h+.08)
    c.getContext('2d').drawImage(src,-left*src.width,-up*src.height)
   }
   if(cut&&layout){
    make(card,'button','放入草稿纸','clipPad',()=>pad(memo,p,d.save,card.querySelector('canvas'),cut.name,JSON.stringify(cut.box)))
    objectCard(card,cut,d.save)
    const hints=make(card,'details','','hintBox')
    make(hints,'summary','例题提示 · 一次看一步')
    const text=cut.text||cut.name
    const prompts=[
     '先圈出已知条件，写下要求的量。'+(text.match(/[^。；\n]{1,45}[？?]/)?.[0]||'用自己的话复述题目。'),
     /函数|y\s*[=＝]/i.test(text)?'试着让 x 取 0 和 1，分别求 y。把这两个点标出来。':/角|三角|对称|圆|图形/.test(text)?'画一张简图，把题里给出的相等、垂直或平行关系标出来。':/方程|[=＝]/.test(text)?'找出等号两边表示的量。能否在两边做同一种运算，简化等式？':'先用一组容易计算的数试一试，看看哪些量一起变化。',
     '换个方法检验，把结果放回题目，逐条检查原来的条件。']
    const lines=make(hints,'div')
    const more=make(hints,'button','给我一个提示','',()=>{
     make(lines,'p',prompts[lines.children.length])
     more.hidden=lines.children.length===prompts.length
     more.textContent='再提示一步'
    })
    hints.open=d.hintCut===cut
    if(hints.open){delete d.hintCut;more.click()}

    const image=card.querySelector('canvas'),target=ink.querySelector('.cut.picked')
    const question=make(card,'p','用自己的话说说，这里写了什么？能举一个例子吗？')
    question.hidden=true
    const test=make(card,'button','遮住原文，自测一下','jump',()=>{
     question.hidden=!question.hidden
     image.hidden=!question.hidden
     target?.classList.toggle('covered',image.hidden)
     test.textContent=image.hidden?'揭晓原文':'遮住原文，自测一下'
    })
   }
   if(n){
    const refs=make(card,'details','','otherPages');refs.hidden=n.pages.length<2
    make(refs,'summary','本书另有 '+(new Set(n.pages.filter(x=>x!==p)).size)+' 页提到它')
    const pages=make(refs,'div','','pills')
    for(const i of [...new Set([p,...n.pages])])make(pages,'button','P'+i,i===p?'sel':'',()=>{if(i!==p){d.pending={n};page(i)}})
    if(n.entries)wordCard(card,n,d,p,all,choose)
    else if(general){
     explore(card,n,d,p,cut?.text||str)
     const ask=make(card,'details','','askTopic')
     make(ask,'summary','问老师 · 原文检索')
     ask.ontoggle=()=>{if(ask.open&&!ask.querySelector('.workshop'))workshop(ask,n,d,p,cut?.text||str,null,true)}
     if(cut&&d.askCut===cut){delete d.askCut;ask.open=true}
    }
    else{
    make(card,'button','进入自由实验室 ↗','toLab',()=>d.launch(p,n,cut))
    const chosenText=cut?(cut.text||cut.name):str
    workshop(card,n,d,p,chosenText,cut?formulaLab(cut.text,cut.name):null)

    assistant(card,n,d,p,cut)
    make(card.querySelector('.quickStudy>div'),'button','知识主页','topicOpen',()=>d.home(n,p))
    if(cut&&d.askCut===cut){
     delete d.askCut
     card.querySelector('.workTabs button:nth-child(2)').click()
     card.querySelector('.conversation + div + textarea').value='请帮我理解这段摘录，先给一个提示。'
    }
    make(card,'button','探索这个知识点 →','primary',()=>d.learn(n))
    }
    make(card,'button','写下想法','',()=>{tab(true);$('answer').focus()})
   }
   if(cut)make(card,'button','取消高亮','',()=>{memo.clips.splice(memo.clips.indexOf(cut),1);cuts.splice(cuts.indexOf(cut),1);d.save();selected=null;draw()})
  }
  const query=search.value.trim().toLowerCase()
  if(mode==='目录'&&!query){
   make(body,'p',d.outline.length?'选择章节，翻到对应页。':'未识别到标题。旧教材可在知识地图选择本书更新章节索引。')
   for(const item of d.outline){
    const row=make(body,'button','','termRow',()=>page(item.p))
    make(row,item.depth?'span':'strong',(item.depth?'　':'章 · ')+item.name);make(row,'small','P'+item.p)
   }
   return
  }
  const rows=query?all.filter(x=>x.name.toLowerCase().includes(query)||x.entries?.some(v=>v.meaning.includes(query))||(x.entries&&d.lexicon?.[x.name.toLowerCase()]?.[1]?.includes(query))):mode==='本页'?here:mode==='全书'?all:memo.clips
  make(body,'p',query?'找到 '+rows.length+' 个知识点':mode==='摘录'?'点击摘录，回到原页':mode==='本页'?(d.vocabulary?'点原文单词，听读或练拼写。':layout?'点击标记，或框选文字和图形。':'点击知识点开始探索。'):'按教材页码排列')
  if(!rows.length){
   make(body,'p',query?'换个关键词试试。':mode==='摘录'?'还没有保存摘录。':'这一页没有收录知识点。')
   if(!query&&mode==='本页'){
    const next=all.find(x=>x.p>p)
    if(next)make(body,'button','翻到「'+next.name+'」 · 第 '+next.p+' 页 →','jump',()=>choose(next))
   }
  }
  for(const row of rows){
   const clip=!!row.box,item=clip?find(row):row
   const b=make(body,'button','','termRow',()=>choose(item,clip?row:null))
   make(b,'span',row.name+(d.record(row.k)?.result==='retry'?' · 待补强':d.record(row.k)?.result==='pass'?' · 已验证':''));make(b,'small','P'+(mode==='本页'&&!query?p:row.p)+'  ›')
  }
 }
 search.oninput=()=>{selected=null;draw()}
 function toggle(on){
  $('toolHint').textContent=on?'在课本上拖框，松开后选择例题提示、问老师或放入草稿纸。':layout?'框选题目可以看提示、问老师或在草稿纸上演算。':'点击知识点，或打开草稿纸边读边算。'
  drag=null;ink.classList.toggle('drawing',on);pen.textContent=on?'取消框选':'框选高亮';pen.classList.toggle('sel',on)
  ink.querySelector('.draft')?.remove()
 }
 pen.hidden=!layout;pen.disabled=false;toggle(false)
 pen.onclick=()=>{tab(false);toggle(!ink.classList.contains('drawing'));if(ink.classList.contains('drawing'))message('在课本上拖出一个框，松开后给摘录命名。')}
 function point(e){
  const r=ink.getBoundingClientRect(),clamp=x=>Math.max(0,Math.min(1,x))
  return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]
 }
 ink.onpointerdown=e=>{
  if(!ink.classList.contains('drawing')||!e.isPrimary)return
  ink.setPointerCapture(e.pointerId);drag=point(e)
 }
 ink.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const [x,y]=point(e),[a,b]=drag
  ink.querySelector('.draft')?.remove()
  drag.box=[Math.min(a,x),Math.min(b,y),Math.abs(a-x),Math.abs(b-y)]
  mark(drag.box,'draft')
 }
 ink.onpointercancel=()=>toggle(false)
 ink.onpointerup=async e=>{
  if(!drag||!e.isPrimary)return
  const box=drag.box;toggle(false)
  if(!box||box[2]<.01||box[3]<.005)return message('请拖出一个大一点的框。')
  const result=await selectArea(layout,box,sheet,selected?.n?.name,here)
  if(!result)return
  const {name,text,intent}=result
  try{
   const n=await d.add(name,p)
   memo.clips.unshift({p,name,k:n.k,box,text,color:$('inkColor').value})
   if(intent==='hint')d.hintCut=memo.clips[0]
   if(intent==='ask')d.askCut=memo.clips[0]
   await d.save()
   if(d.memo.page===p){d.mode='摘录';d.pending={n,cut:memo.clips[0]};spread(book,p,layout,page,message,str);if(intent==='pad')body.querySelector('.clipPad')?.click();if(intent==='lab')$('pageLab').click()}
  }catch{message('摘录未保存，请检查浏览器存储空间。')}
 }
 desk(book,p,page,layout,mode,c=>choose(find(c),c))
 readerUI(d,here,choose,()=>selected)
 if(d.tool){const id=d.tool;delete d.tool;queueMicrotask(()=>runTool(id))}
 if(selected)choose(selected.n,selected.cut)
 else {if(mode==='本页'&&!here.length&&all.length)mode='全书';draw()}
}
