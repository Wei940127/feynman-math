const $=id=>document.getElementById(id)
function add(parent,tag,text,action){
 const el=document.createElement(tag);el.textContent=text;parent.append(el)
 if(action)el.onclick=action
 return el
}
let teardown
export function unmountDesk(){teardown?.();teardown=null}
export function desk(book,p,page,layout,mode,selectClip){
 unmountDesk()
 const d=book.desk,{memo:m,save}=d,reader=$('reader'),paper=$('paper'),sheet=$('sheet'),grip=$('grip'),dock=$('bookDock'),drawer=$('drawer'),pen=$('scribble')
 const marks=m.marks??=[],strokes=(m.strokes??={})[p]??=[]
 let live=true,stroke=null,active=false
 function width(value){
  m.width=Math.min(68,Math.max(39,value))
  reader.style.setProperty('--left',m.width+'%')
  grip.setAttribute('aria-valuenow',Math.round(m.width))
 }
 width(m.width||58)
 grip.onpointerdown=e=>grip.setPointerCapture(e.pointerId)
 grip.onpointermove=e=>{
  if(!grip.hasPointerCapture(e.pointerId))return
  const rect=grip.parentNode.getBoundingClientRect()
  width(100*(e.clientX-rect.left)/rect.width)
 }
 grip.onlostpointercapture=()=>save()
 grip.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();width(m.width+(e.key==='ArrowLeft'?-2:2));save()
 }
 grip.ondblclick=()=>{width(58);save()}
 const resize=()=>{
  reader.classList.toggle('solo',!!d.solo)
  reader.classList.toggle('quiet',!!m.quiet)
  $('wideLab').textContent=d.solo?'退出全屏':'全屏'
  $('focusRead').textContent=m.quiet?'显示知识点':'专注阅读'
 }
 function expand(){d.solo=!d.solo;m.quiet=false;resize();save()}
 $('wideLab').onclick=expand
 $('focusRead').onclick=()=>{m.quiet=!m.quiet;d.solo=false;resize();save()}
 d.reveal=()=>{if(m.quiet){m.quiet=false;resize();save()}}
 resize()
 function panel(key){
  d.drawer=key;drawer.hidden=!key;drawer.replaceChildren()
  for(const b of dock.querySelectorAll('[data-tool]'))b.setAttribute('aria-expanded',String(b.dataset.tool===key))
  if(!key)return
  const head=add(drawer,'div','')
  add(head,'strong',key);add(head,'button','收起 ×',()=>panel(''))
  const list=add(drawer,'div','')
  function jump(num){panel('');page(num)}
  function row(label,num,fn=()=>jump(num)){
   const b=add(list,'button','',fn);add(b,'span',label);add(b,'small','P'+num)
   if(num===p)b.className='now'
  }
  if(key==='目录'){
   if(!d.outline.length)add(list,'p','没有识别到目录。可用“搜索”查找知识点。')
   for(const t of d.outline)row((t.depth?'　':'章 · ')+t.name,t.p)
  }
  if(key==='搜索'){
   const search=add(head,'input','');search.placeholder='搜索本书知识点';search.type='search'
   search.oninput=()=>{
    list.replaceChildren()
    for(const n of d.list().filter(n=>n.name.includes(search.value.trim())).sort((a,b)=>a.p-b.p))row(n.name,n.p,()=>{d.pending={n};jump(n.p)})
    if(!list.childElementCount)add(list,'p','没有匹配的知识点。')
   }
   search.oninput();search.focus()
  }
  if(key==='书签'){
   const i=marks.indexOf(p)
   add(list,'button',i<0?'＋ 收藏第 '+p+' 页':'移除本页书签',()=>{i<0?marks.push(p):marks.splice(i,1);save();panel(key)}).className='now'
   for(const num of [...marks].sort((a,b)=>a-b))row(d.outline.filter(x=>x.p<=num).at(-1)?.name||'已收藏',num)
  }
  if(key==='摘录'){
   if(!m.clips.length)add(list,'p','使用「框选高亮」摘取公式或插图。')
   for(const c of m.clips)row(c.name,c.p,()=>{panel('');selectClip(c)})
  }
  if(key==='批注'){
   const box=add(head,'textarea','');box.rows=4;box.placeholder='写下这页的疑问或发现'
   const notes=m.notes??={}
   box.value=notes[p]||''
   box.oninput=()=>{notes[p]=box.value;save();listNotes()}
   function listNotes(){
    list.replaceChildren()
    for(const k of Object.keys({...m.strokes,...notes})){
     if(notes[k]?.trim()||m.strokes[k]?.length)row(notes[k]?.slice(0,45)||'手写批注',+k)
    }
   }
   listNotes()
  }
 }
 for(const b of dock.querySelectorAll('[data-tool]'))b.onclick=()=>panel(d.drawer===b.dataset.tool?'':b.dataset.tool)
 panel(d.drawer)
 const palette=$('inkColor')
 palette.value=m.color||'#f3bd30';palette.onchange=()=>{m.color=palette.value;save()}
 const layer=$('pencil')
 function render(){
  layer.replaceChildren()
  for(const s of strokes){
   const line=document.createElementNS('http://www.w3.org/2000/svg','polyline')
   line.setAttribute('points',s.points.join(' '));line.setAttribute('stroke',s.color)
   line.setAttribute('vector-effect','non-scaling-stroke');layer.append(line)
  }
  $('undoStroke').disabled=!strokes.length
 }
 function write(on){
  active=on;layer.classList.toggle('writing',on)
  pen.setAttribute('aria-pressed',String(on));pen.textContent=on?'完成手写':'手写'
 }
 pen.hidden=palette.hidden=$('undoStroke').hidden=!layout
 pen.onclick=()=>{if($('ink').classList.contains('drawing'))$('pen').click();write(!active)}
 $('pen').onpointerdown=()=>write(false)
 $('undoStroke').onclick=()=>{strokes.pop();render();save()}
 function trace(e){
  const r=layer.getBoundingClientRect()
  return [Math.round((e.clientX-r.left)*1000/r.width),Math.round((e.clientY-r.top)*1000/r.height)]
 }
 layer.onpointerdown=e=>{
  if(!active||!e.isPrimary)return
  layer.setPointerCapture(e.pointerId)
  stroke={color:palette.value,points:[trace(e)]}
  strokes.push(stroke);render()
 }
 layer.onpointermove=e=>{
  if(!stroke||!layer.hasPointerCapture(e.pointerId))return
  stroke.points.push(trace(e));layer.lastChild.setAttribute('points',stroke.points.join(' '))
 }
 layer.onpointerup=layer.onpointercancel=e=>{if(stroke&&e.isPrimary){stroke=null;save()}}
 render();write(false)
 const escape=e=>{if(e.key==='Escape'&&!$('reader').hidden&&!document.body.classList.contains('guiding')){
  if(d.solo)expand()
  else if(active)write(false)
  else if(d.drawer)panel('')
  else if(m.quiet)$('focusRead').click()
 }}
 document.addEventListener('keydown',escape)
 const trail=m.trail??={list:[],index:-1}
 if(trail.list[trail.index]!==p){
  trail.list.splice(trail.index+1,Infinity,p)
  if(trail.list.length>80)trail.list.shift()
  trail.index=trail.list.length-1
  save()
 }
 for(const [key,direction] of [['rewind',-1],['forward',1]]){
  const b=$(key),index=trail.index+direction,dest=trail.list[index]
  b.disabled=!dest
  b.title=dest?'第 '+dest+' 页':b.ariaLabel
  b.onclick=()=>{trail.index=index;save();page(dest)}
 }
 const before=$('beforePage'),after=$('afterPage')
 function flow(){
  $('scrollMode').textContent=m.flow?'切换单页':'连续滚动'
  before.hidden=after.hidden=true
  $('facing').hidden=!layout
  const facing=!!(layout&&m.facing)
  $('facing').textContent=facing?'单页':'双页'
  $('facing').onclick=()=>{m.facing=!facing;m.flow=false;save();page(p)}
  paper.classList.toggle('facing',facing&&p<book.count)
  if(!m.flow&&!facing)return
  const current=layout?sheet:$('paperText')
  const rebase=d.offset;delete d.offset
  for(const [el,num] of [[before,p-1],[after,p+1]]){
   if((facing&&el===before)||num<1||num>book.count)continue
   el.hidden=false;el.replaceChildren()
   el.setAttribute('aria-label','翻到第 '+num+' 页')
   el.onclick=()=>page(num)
   if(book.pdf){
    el.style.aspectRatio=layout?layout.view.width+'/'+layout.view.height:'3/4'
    ;(async()=>{
     const pg=await book.pdf.getPage(num)
     if(!live)return
     const v=pg.getViewport({scale:1}),viewport=pg.getViewport({scale:1150/v.width})
     const c=document.createElement('canvas');c.width=viewport.width;c.height=viewport.height
     await pg.render({canvasContext:c.getContext('2d'),viewport}).promise
     if(live)el.append(c)
    })().catch(()=>{if(live)el.textContent='点此查看第 '+num+' 页'})
   }else{el.style.aspectRatio='auto';el.textContent=book.pages[num-1]}
  }
  if(facing)return
  function offset(el){return el.getBoundingClientRect().top-paper.getBoundingClientRect().top}
  paper.scrollTop+=offset(current)-(rebase??14)
  let pending=false
  paper.onscroll=()=>{
   if(pending||!live||!m.flow||paper.hidden||!paper.clientHeight)return
   const center=paper.clientHeight*.45
   const next=!after.hidden&&offset(after)<center?after:!before.hidden&&offset(current)>center?before:null
   if(next&&current.offsetHeight>=paper.clientHeight*.45){pending=true;d.offset=offset(next);page(p+(next===before?-1:1))}
  }
 }
 $('scrollMode').onclick=()=>{m.facing=false;m.flow=!m.flow;save();page(p)}
 flow()
 const positions=m.positions??={}
 let timer
 function remember(){
  if(m.flow||paper.hidden||!paper.clientHeight)return
  positions[p]=[paper.scrollTop,paper.scrollLeft,sheet.classList.contains('large')]
  clearTimeout(timer);timer=setTimeout(()=>{timer=null;save()},350)
 }
 function flush(){if(timer){clearTimeout(timer);timer=null;save()}}
 if(!m.flow&&positions[p]&&!d.pending){
  const [y,x,big]=positions[p]
  sheet.classList.toggle('large',!!big);$('zoom').textContent=big?'还原':'放大'
  paper.scrollTop=y;paper.scrollLeft=x
 }
 paper.addEventListener('scroll',remember)
 window.addEventListener('pagehide',flush)
 teardown=()=>{
  flush();paper.removeEventListener('scroll',remember);window.removeEventListener('pagehide',flush)
  reader.classList.remove('railOpen','toolsOpen');paper.classList.remove('facing');live=false;document.removeEventListener('keydown',escape);paper.onscroll=null
  before.hidden=after.hidden=true;before.replaceChildren();after.replaceChildren()
  layer.replaceChildren();drawer.hidden=true;dock.inert=true
 }
 dock.inert=false
}
