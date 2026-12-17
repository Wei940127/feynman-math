function button(el,text,fn){
 const b=document.createElement('button')
 b.textContent=text;b.onclick=fn;el.append(b);return b
}
export function studio(container,root,record,save,tool){
 const sym=root.classList.contains('symLab')
 const bar=document.createElement('div')
 bar.className='studioBar'
 container.prepend(bar)
 const modes=document.createElement('div');modes.className='studioModes';bar.append(modes)
 const challenge=root.querySelector('.quest')
 const text=document.createElement('div');bar.append(text);text.className='studioTask'
 const zone=document.createElement('div');zone.className='film';bar.append(zone)
 const thumbs=document.createElement('div');thumbs.className='thumbs';bar.append(thumbs)
 const note=document.createElement('small');note.role='status';bar.append(note)
 const fields=()=>[...root.querySelectorAll(sym?'.symControls input[type=range]':'.knobs input[type=range]')]
 const step=j=>root.querySelectorAll('.symNav button')[j]?.click()
 let mode=0,frame=0
 function stop(){cancelAnimationFrame(frame);frame=0;play.textContent='▶ 播放'}
 function set(f,v){
  if(!f||f.disabled)return
  f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}))
 }
 function select(i){
  stop();mode=i;text.replaceChildren()
  Array.from(modes.children).forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
  note.textContent=''
  if(challenge)challenge.open=i===1
  if(sym){step([1,3,4][i]);if(i===1){root.classList.remove('noGuides');lines.setAttribute('aria-pressed',true)}}
  if(i===1&&sym){
   text.append('移动 O 或三角形，让 O 与 A 在水平方向相距 60 个画布单位。初始距离为 53。')
   button(text,'验证位置',()=>{
    const [o,x]=fields()
    if(!x)return
    const distance=53+Number(x.value)-Number(o.value)
    note.textContent='当前水平距离 '+distance+(distance===60?' · 挑战完成！':' · 再调整一下。')
    if(distance===60){record.verified=true;save()}
   })
  }else if(i===1&&challenge){
   challenge.scrollIntoView({block:'center'})
  }else if(i===1){
   text.textContent='自查挑战 · 只改变一个条件，记录 A 和 B，找出一个保持不变的量。'
  }else if(i===2&&!sym){
   const field=document.createElement('textarea');field.placeholder='教同桌试一次。你改变了什么？发现了什么？怎样验证？'
   field.value=record.summary||''
   field.oninput=()=>{record.summary=field.value;const other=root.querySelector('textarea');if(other)other.value=field.value;save()}
   text.append(field)
  }
  refresh()
 }
 ;['探索','挑战','讲解'].map((label,i)=>button(modes,label,()=>select(i))).forEach((b,i)=>b.setAttribute('aria-pressed',i===0))
 const play=button(zone,'▶ 播放',()=>{
  if(frame)return stop()
  if(sym&&!fields().length)step(1)
  const f=fields().find(x=>!x.disabled)
  if(!f){note.textContent='请先解锁一个参数。';return}
  const max=sym&&record.step===1?180:Number(f.max)
  const from=+f.value>=max?Number(f.min):+f.value
  const begin=performance.now()
  play.textContent='Ⅱ 暂停'
  function tick(now){
   if(!bar.isConnected||!root.isConnected||!root.closest('dialog[open]')||f.disabled||!f.isConnected)return stop()
   const t=Math.max(0,Math.min(1,(now-begin)/2200))
   const v=Math.round(from+(max-from)*t)
   if(+f.value!==v)set(f,v)
   if(t<1)frame=requestAnimationFrame(tick)
   else stop()
  }
  frame=requestAnimationFrame(tick)
 })
 const lines=button(zone,'辅助线',()=>{
  root.classList.toggle('noGuides')
  lines.setAttribute('aria-pressed',!root.classList.contains('noGuides'))
 })
 lines.hidden=!sym;lines.setAttribute('aria-pressed',true)
 function gallery(){
  thumbs.replaceChildren()
  for(const s of record.shots||[]){
   const b=button(thumbs,'',()=>{
    stop()
    if(sym){step(s.step);root.classList.toggle('noGuides',s.guides===false);lines.setAttribute('aria-pressed',s.guides!==false)}
    fields().forEach((f,j)=>{f.disabled=false;set(f,s.values[j])})
    refresh()
    note.textContent='已恢复快照参数'
   })
   const img=document.createElement('img');img.alt='恢复实验快照'
   if(s.url.startsWith('data:image/svg+xml'))img.src=s.url
   b.append(img,document.createTextNode(s.label))
  }
 }
 const capture=button(zone,'保存快照',()=>{
  const svg=root.querySelector('.symCanvas svg,.plot svg')
  if(!svg)return
  const clone=svg.cloneNode(true)
  clone.setAttribute('width','360');clone.setAttribute('height','230')
  if(root.classList.contains('noGuides'))clone.querySelectorAll('line[stroke-dasharray]').forEach(l=>l.remove())
  const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone))
  record.shots=[...(record.shots||[]).slice(-1),{url,guides:!root.classList.contains('noGuides'),step:record.step||0,values:fields().map(f=>f.value),label:fields().map(f=>f.value).join(' · ')||'原图'}]
  gallery();save();note.textContent='保留最近两张，点快照恢复参数。'
 })
 const locks=document.createElement('div');locks.className='locks';zone.append(locks)
 function refresh(){
  locks.replaceChildren()
  const fs=fields()
  play.hidden=!sym&&!fs.length
  capture.hidden=!sym&&!fs.length
  for(const f of fs){
   const label=f.closest('label')?.firstChild?.textContent.trim()||'参数'
   const b=button(locks,'',()=>{
    stop();f.disabled=!f.disabled;refresh()
   })
   b.textContent=(f.disabled?'解锁':'锁定')+label;b.setAttribute('aria-pressed',f.disabled)
  }
  root.classList.toggle('hasLock',fs.some(f=>f.disabled))
 }
 root.onpointerdown=e=>{if(!bar.contains(e.target))stop()}
 if(sym)new MutationObserver(()=>{
  refresh()
  const i=record.step===4?2:record.step===3&&mode===1?1:0
  if(i!==mode){mode=i;text.replaceChildren();Array.from(modes.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
 }).observe(root,{childList:true})
 refresh();gallery()
}
