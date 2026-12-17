import {studio} from './studio.js'
import {pad} from './pad.js'
import {symmetry} from './symmetry.js?zy=3'
import {inquiry} from './inquiry.js?zy=3'
import {labs,matchLab} from './labs.js?explore=1'
import {formulaLab} from './selection.js?next=1'

function add(parent,tag,text='',cls=''){
 const e=document.createElement(tag)
 e.className=cls;e.textContent=text;parent.append(e)
 return e
}
const pageHas=(n,p)=>n.p===p||n.pages.includes(p)
export function candidates(list,p,selected){
 const sorted=list.slice().sort((a,b)=>a.p-b.p)
 const here=sorted.filter(n=>pageHas(n,p))
 const current=here.find(n=>n.k===selected)||here.find(n=>matchLab(n.name))||here[0]
 return {sorted,here,current}
}
export function bookLab({books,data,save,visit,visible,refresh},start={}){
 const dlg=add(document.body,'dialog','','portfolio bookLab')
 const header=add(dlg,'div','','folioBar')
 add(header,'h2','自由实验室')
 add(header,'button','← 返回').onclick=()=>dlg.close()
 dlg.onclose=()=>{dlg.remove();refresh?.()}
 dlg.setAttribute('aria-label','自由实验室')
 const context=add(dlg,'div','','labContext')
 const switcher=add(header,'button','切换教材与知识点 ▾','switcher')
 header.insertBefore(switcher,header.lastChild.previousElementSibling)
 switcher.onclick=()=>{context.hidden=!context.hidden;switcher.setAttribute('aria-expanded',!context.hidden)}
 const bookField=add(context,'label','教材')
 const shelf=add(bookField,'select');shelf.ariaLabel='实验关联教材'
 for(const b of books)shelf.add(new Option(b.title,b.id))
 shelf.add(new Option('不关联教材 · 原自由实验记录',''))
 shelf.value=start.book?.id||books.find(b=>b.id===data.lastBook)?.id||books.at(-1)?.id||''
 const nodeField=add(context,'label','知识点')
 const picker=add(nodeField,'select');picker.ariaLabel='实验关联知识点'
 const trail=add(dlg,'div','','labTrail'),work=add(dlg,'div','','labWork')
 let book,memo,reading,list,here
 function switchBook(){
  book=books.find(b=>b.id===shelf.value)
  picker.replaceChildren();nodeField.hidden=!book
  if(!book){memo=null;render();return}
  memo=(data.reading??={})[book.id]??={page:1,clips:[]}
  reading=book===start.book?start.page:memo.page
  const chosen=book===start.book?start.node?.k:null
  const scope=candidates(visible(book),reading,chosen||memo.activeConcept)
  list=scope.sorted;here=scope.here
  const group=(label,items)=>{
   if(!items.length)return
   const g=add(picker,'optgroup');g.label=label
   for(const n of items)g.append(new Option(n.name+'　P'+(here.includes(n)?reading:n.p),n.k))
  }
  if(!here.length)picker.add(new Option('第 '+reading+' 页暂无知识点 · 从本书选择',''))
  group('本页 · 第 '+reading+' 页',here)
  const rest=list.filter(n=>!here.includes(n))
  const sections=new Map()
  for(const n of rest){
   const title=n.chapter||n.kind?.split(' · ')[1]||book.outline?.filter(t=>!t.depth&&t.p<=n.p).at(-1)?.name||'全书知识点'
   if(!sections.has(title))sections.set(title,[])
   sections.get(title).push(n)
  }
  for(const [title,items] of sections)group(title,items)
  const last=memo.lastLab
  const prior=last?.from===reading&&list.find(n=>n.k===last.key)
  picker.value=chosen||here.find(n=>n.k===memo.activeConcept)?.k||prior?.k||scope.current?.k||''
  render()
 }
 function render(){
  trail.replaceChildren();work.replaceChildren()
  const n=book&&list.find(n=>n.k===picker.value)
  if(book&&!n){context.hidden=false;switcher.setAttribute('aria-expanded','true')
   add(trail,'span','正在读第 '+reading+' 页 · 本页没有识别到知识点')
   add(trail,'button','返回本页').onclick=()=>{dlg.close();visit(book,null,reading)}
   add(work,'h3',list.length?'从这本书开始实验':'先到课本中框选一个知识点')
   const ordered=list.slice().sort((a,b)=>Number(!!matchLab(b.name))-Number(!!matchLab(a.name))||Math.abs(a.p-reading)-Math.abs(b.p-reading))
   for(const item of ordered.slice(0,6)){
    add(work,'button',item.name+' · P'+item.p,'labSuggestion').onclick=()=>{picker.value=item.k;render()}
   }
   return
  }
  context.hidden=!!n;switcher.setAttribute('aria-expanded',!context.hidden)
  const p=n&&(pageHas(n,reading)?reading:n.p)
  const id=n&&JSON.stringify([n.k,p])
  const room=n?((memo.labRooms??={})[id]??={left:{},right:{}}):(data.sandbox??={left:{},right:{}})
  const clip=book===start.book&&start.node?.k===n?.k?start.cut:null
  const source=clip?.text||(n&&p===n.p?n.quote:'')||''
  const matched=n?(clip?formulaLab(clip.text,n.name):matchLab(n.name)):matchLab('一次函数')
  const guided=n?.name.includes('中心对称')
  if(n){
   memo.lastLab={from:reading,key:n.k}
   const title=[n.chapter,n.section,n.name].filter((x,i,a)=>x&&a.indexOf(x)===i).join(' / ')
   add(trail,'span',title+' · 第 '+p+' 页'+(p===reading?' · 当前页':' · 阅读停在 P'+reading))
   add(trail,'button','回到课本 P'+p+' →').onclick=()=>{dlg.close();visit(book,n,p)}
   if(guided){
    const records=(memo.experiments??={})[id]??={}
    add(work,'button','把实验图放入草稿纸','labPad').onclick=()=>pad(memo,p,save,work.querySelector('.symCanvas svg'),n.name+' · 实验',String(Date.now()))
    const sym=add(work,'section','','symLab'),rec=records['中心对称 · 半圈实验']??={samples:[]}
    symmetry(sym,rec,save,add)
    studio(work,sym,rec,save)
   }else if(!matched)add(work,'small','本知识点使用教材对照实验。也可以手动选择其他工具。')

  }else add(trail,'span','独立空间 · 这里的记录不会写入教材。')
  const base=guided?add(work,'details'):work
  if(guided)add(base,'summary','其他工具与原实验记录')
  const hypothesis=add(base,'details','','hypothesis')
  add(hypothesis,'summary',room.question?'我的问题 · '+room.question:'写下自己的问题')
  const question=add(hypothesis,'input');question.ariaLabel='实验问题'
  question.placeholder=matched?.[2]||'今天想研究什么？';question.value=room.question||''
  question.oninput=()=>{room.question=question.value;hypothesis.firstChild.textContent=room.question?'我的问题 · '+room.question:'写下自己的问题';save()}
  const toggle=add(base,'button','＋ 打开对照窗口','labCompare')
  const pair=add(base,'div','','pair solo')
  toggle.onclick=()=>{const solo=pair.classList.toggle('solo');toggle.textContent=solo?'＋ 打开对照窗口':'收起对照窗口';toggle.setAttribute('aria-expanded',!solo)}
  for(const key of ['left','right']){
   const side=key==='left'?'左':'右'
   const block=add(pair,'div','','workArea')
   add(block,'strong',side==='左'?'主实验':'对照实验 · 改变一个条件','compareTitle')
   if(n)add(block,'button','把实验图放入草稿纸','labPad').onclick=()=>{
    const svg=block.querySelector('.plot svg')
    if(svg)pad(memo,p,save,svg,n.name+' · 实验',JSON.stringify([n.k,key,Date.now()]))
    else pad(memo,p,save)
   }
   const state=room[key],notes=n?((memo.experiments??={})[id]??={}):state
   const planned=start.challenge&&key==='left'&&book===start.book&&start.node?.k===n?.k
   const tool=planned?matched:state.tool==='教材对照实验'?null:state.tool&&state.tool!==matched?.[0]?labs.find(l=>l[0]===state.tool):matched
   inquiry(add(block,'div'),{name:n?.name||'我的问题',page:p,source,lab:tool,notes,save,
    prefix:n?'自由实验·'+side+' · '+n.name+' · ':'',onTool:name=>{if(state.tool!==name){state.tool=name;save()}}})
  }
 }
 shelf.onchange=switchBook;picker.onchange=render
 switchBook();dlg.showModal()
 if(start.challenge)work.querySelector('.studioModes button:nth-child(2)')?.click()
}
