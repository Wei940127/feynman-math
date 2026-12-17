import {read} from './shelf.js?words=1'
const $=id=>document.getElementById(id)
const covers=new Map()
let observer,queue=Promise.resolve()
function el(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n
}
async function cover(target,b,parse){
 if(!target.isConnected||$('home').hidden)return
 let doc
 try{
  if(!covers.has(b.id)){
   const f=await read('sources',b.id)
   if(!f)return
   doc=(await parse(f,b.id)).pdf
   const page=await doc.getPage(1),size=page.getViewport({scale:1})
   const viewport=page.getViewport({scale:Math.min(360/size.width,480/size.height)})
   const canvas=document.createElement('canvas')
   canvas.width=viewport.width;canvas.height=viewport.height
   await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
   if(covers.size>=60)covers.delete(covers.keys().next().value)
   covers.set(b.id,canvas.toDataURL('image/jpeg',.86))
  }
  const img=el(target,'img');img.alt='';img.onload=()=>{if(img.naturalWidth>img.naturalHeight*1.15)img.className='wrapCover'};img.src=covers.get(b.id)
 }catch{/* Printed title remains visible when the first page is unavailable. */}
 finally{await doc?.destroy().catch(()=>{})}
}
export function library(books,data,parse,open,temporary){
 const state=b=>data.reading?.[b.id]
 const title=b=>b.title.replace(/\.(pdf|md|markdown|txt)$/i,'')
 const sorted=[...books].sort((a,b)=>Number(b.id===data.lastBook)-Number(a.id===data.lastBook)||(state(b)?.opened||0)-(state(a)?.opened||0)||b.date-a.date)
 const latest=sorted.find(b=>b.id===data.lastBook),head=$('resume'),grid=$('shelves'),q=$('bookQuery')
 head.replaceChildren();head.hidden=!latest
 $('bookCount').textContent=books.length+' 本'
 q.value='';q.hidden=!books.length
 document.querySelector('.safe').lastChild.textContent=temporary?'临时阅读模式，刷新后新增教材可能丢失。':'教材、摘录和进度保存在当前浏览器。请勿清除本站数据。'
 function bind(button,b){
  button.onclick=async()=>{button.disabled=true;try{await open(b)}finally{button.disabled=false}}
 }
 if(latest){
  const p=state(latest)?.page||1
  const info=el(head,'div')
  el(info,'small','上次读到　·　第 '+p+' / '+latest.count+' 页')
  el(info,'h2',title(latest))
  bind(el(head,'button','继续阅读 →','primary'),latest)
 }
 function draw(){
  observer?.disconnect()
  grid.replaceChildren()
  const matches=sorted.filter(b=>b.title.toLowerCase().includes(q.value.trim().toLowerCase()))
  const targets=new Map()
  observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    const t=entry.target
    observer.unobserve(t)
    queue=queue.then(()=>cover(t,targets.get(t),parse)).catch(()=>{})
   }
  })
  for(const b of matches){
   const card=el(grid,'button','','volume')
   bind(card,b);card.title=b.title
   const stage=el(card,'div','','bookStage')
   const face=el(stage,'div',title(b),'jacket');face.setAttribute('aria-hidden','true')
   if(/\.pdf$/i.test(b.title)){targets.set(face,b);observer.observe(face)}
   if(b===latest)el(stage,'small','最近阅读','ribbon')
   el(card,'strong',title(b))
   const p=state(b)?.page
   el(card,'small',(b.vocabulary?b.nodes.filter(n=>n.entries).length+' 词':data.reading?.[b.id]?.subject||b.subject||'教材')+' · '+(p?'读到第 '+p+' 页':'未开始')+'　·　共 '+b.count+' 页')
   const track=el(card,'div','','readTrack')
   el(track,'div').style.width=(p||0)/b.count*100+'%'
  }
  if(matches.length&&!q.value){
   const add=el(grid,'button','','addVolume')
   el(add,'span','＋');el(add,'strong','添加教材')
   add.onclick=()=>$('file').click()
  }
  if(!matches.length){
   const empty=el(grid,'div','','noBooks')
   el(empty,'h3',books.length?'没有找到这本书':'把第一本教材放上书桌')
   el(empty,'p',books.length?'试试书名中的几个字。':'添加后，点击封面就能翻书、框选重点、记下想法。')
   el(empty,'button',books.length?'查看全部教材':'＋ 选择教材','primary').onclick=()=>{if(books.length){q.value='';draw()}else $('file').click()}
  }
 }
 q.oninput=draw;draw()
}
