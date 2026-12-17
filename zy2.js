import {matchLab} from './labs.js?explore=1'
const $=id=>document.getElementById(id)
function btn(parent,label,action){
 const b=document.createElement('button');b.textContent=label;b.onclick=action;parent.append(b);return b
}
export function startUI(){
 $('readerSearch').onclick=()=>$('findTools').click()
 const toggle=$('sideSwitch'),body=document.body
 function sync(){
  const desktop=innerWidth>=1060&&!$('home').hidden&&!body.classList.contains('guiding')
  toggle.setAttribute('aria-expanded',desktop?!body.classList.contains('navClosed'):body.classList.contains('navOpen'))
 }
 toggle.onclick=()=>{
  const desktop=innerWidth>=1060&&!$('home').hidden&&!body.classList.contains('guiding')
  body.classList.toggle(desktop?'navClosed':'navOpen');sync()
 }
 document.addEventListener('click',e=>{
  if(!toggle.contains(e.target)){body.classList.remove('navOpen');sync()}
 })
 window.addEventListener('resize',sync)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
   body.classList.remove('navOpen');$('reader').classList.remove('railOpen','toolsOpen');sync()
  }
 })
 const dlg=$('welcome'),section=dlg.querySelector('section')
 const finish=()=>{try{localStorage.setItem('zhiye:welcome2','done')}catch{}}
 dlg.onclose=finish
 dlg.querySelector('button').onclick=()=>dlg.close()
 function tour(i=0){
  section.replaceChildren()
  const [title,desc]=[
   ['从一页课本开始','选择一本教材，或用有理数示范课试学。教材保存在这个浏览器中。'],
   ['从书里挑一个问题','点课本里的高亮词。也可以用「框选高亮」选一道题，把它放进草稿纸。'],
   ['动手试，再讲给别人听','先改变一个条件，观察结果。切到挑战验证猜想，最后合上书，用自己的话解释。']
  ][i]
  const h=document.createElement('h2'),text=document.createElement('p')
  h.textContent=title;text.textContent=desc;section.append(h,text)
  if(i<2)btn(section,'下一步 · '+(i+1)+'/3',()=>tour(i+1))
  else btn(section,'回到书桌',()=>dlg.close())
  for(const [name,id] of [['添加教材','addBook'],['试学有理数','demo']])btn(section,name,()=>{dlg.close();$(id).click()})
  if(!dlg.open)dlg.showModal()
 }
 $('tour').onclick=()=>tour()
 const observer=new MutationObserver(()=>{
  if(!body.classList.contains('firstDesk'))return
  observer.disconnect()
  try{if(!localStorage.getItem('zhiye:welcome2'))$('tour').classList.add('suggested')}catch{}
 })
 observer.observe(body,{attributes:true,attributeFilter:['class']})
}
export function readerUI(d,here,choose,selected){
 const reader=$('reader'),actions=$('mobileActions')
 const close=()=>{if(d.solo)$('wideLab').click();reader.classList.remove('railOpen','toolsOpen')}
 $('foldRail').onclick=close
 actions.querySelector('[data-pane=explore]').textContent='探索'+(here.length?' · '+here.length:'')
 actions.onclick=e=>{
  const mode=e.target.dataset.pane
  if(!mode)return
  if(mode==='more'){reader.classList.remove('railOpen');reader.classList.toggle('toolsOpen');return}
  close()
  if(mode==='read'){if($('ink').classList.contains('drawing'))$('pen').click();if($('scribble').getAttribute('aria-pressed')==='true')$('scribble').click();return}
  if(mode==='pad')return $('scratch').click()
  d.reveal();reader.classList.add('railOpen');$('concepts').click()
  if(mode==='ask'){
   if(!selected()&&here.length)choose(here.find(n=>matchLab(n.name))||here[0])
   const b=reader.querySelector('.play .askNow')
   const ask=reader.querySelector('.play .askTopic')
   if(ask){ask.open=true;ask.scrollIntoView({block:'center'})}
   else if(b)b.click()
   else{const field=reader.querySelector('.railTop input');field.placeholder='本页暂无知识点，先搜索要问的概念';field.focus()}
  }
 }
 const paper=$('paper')
 let start
 paper.ontouchstart=e=>{
  start=e.touches.length===1&&!e.target.closest('button,.drawing,#pencil')?e.touches[0]:null
 }
 paper.ontouchcancel=()=>{start=null}
 paper.ontouchend=e=>{
  if(!start||innerWidth>800||paper.scrollWidth>paper.clientWidth+4||e.touches.length)return
  const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
  start=null
  if(Math.abs(dx)>85&&Math.abs(dy)<32)$(dx<0?'next':'prev').click()
 }
}
export function assistant(card,n,d,p,cut){
 const box=document.createElement('section');box.className='quickStudy'
 const lab=matchLab(n.name),old=d.record(n.k)
 const question=document.createElement('strong')
 question.textContent=old?.result==='retry'?'上次遇到难点，先换个例子试试。':n.name.includes('中心对称')?'绕 O 转半圈后，怎样找到对应点？':lab?.[2]||'在第 '+p+' 页，找到一个能说明「'+n.name+'」的例子。'
 box.append(question)
 const actions=document.createElement('div');box.append(actions)
 const launch=card.querySelector('.toLab')
 launch.textContent='动手试试 ↗';actions.append(launch)
 for(const [j,title] of [[1,'问老师'],[2,'讲给我听']]){
  const b=btn(actions,title,()=>{
   const target=card.querySelectorAll('.workTabs button')[j]
   target.click()
   target.scrollIntoView({block:'center'})
  })
  if(j===1)b.className='askNow'
 }
 card.querySelector('h2').after(box)
 const area=card.querySelector('.workshop')
 if(!cut&&area){
  const more=document.createElement('details')
  more.className='extraStudy'
  more.innerHTML='<summary>随课练习与引导学习</summary>'
  area.before(more);more.append(area)
  for(const b of [...actions.children].slice(1)){
   b.addEventListener('click',()=>{more.open=true},true)
  }
 }
}
