export function rotate([x,y],[u,v],angle){
 const t=angle*Math.PI/180
 return [u+(x-u)*Math.cos(t)+(y-v)*Math.sin(t),v-(x-u)*Math.sin(t)+(y-v)*Math.cos(t)]
}
export function symmetry(host,r,save,add){
 const stages=['观察','旋转','找规律','验证','讲给别人听']
 const patch=values=>{Object.assign(r,values);save()}
 function show(){
  host.replaceChildren()
  const i=r.step||0
  const goal=add(host,'div','','symGoal')
  add(goal,'strong','今天的目标 · 不用量角器，也能找到点 A 绕 O 转半圈后的位置。')
  add(goal,'small','下面是五种探索方式。任选一项，随时切换，想从头学就从观察开始。')
  const nav=add(host,'div','','symNav')
  stages.forEach((s,j)=>{
   const b=add(nav,'button',(j+1)+' '+s)
   b.setAttribute('aria-pressed',i===j)
   b.onclick=()=>go(j)
  })
  function go(j){
   patch({step:j})
   show()
   host.querySelector('.symNav [aria-pressed=true]').focus({preventScroll:true})
   host.querySelector('.symNav').scrollIntoView({block:'nearest'})
  }
  add(host,'strong',[
   '找到绿色三角形和中心 O。绕 O 转半圈，A 会落在哪里？',
   '绕 O 拖动，或点角度按钮，看看 A 转到哪里。',
   '沿虚线看三对顶点。它们的连线经过哪里？O 把每条线分成了怎样的两段？',
   '换一个条件再试。移动 O、平移三角形或改变形状，刚才的规律还成立吗？',
   '假如同桌没见过这幅图，你会怎样告诉他如何找到 A′？'
  ][i],'observe')
  const canvas=add(host,'div','','symCanvas')
  const past=[],future=[]
  const snapshot=()=>Object.fromEntries(['angle','o','x','h'].map(k=>[k,r[k]??(k==='h'?55:0)]))
  const remember=()=>{past.push(snapshot());future.length=0}
  const read=add(host,'div','','symRead')
  const coach=add(host,'div','','symCoach')
  add(coach,'strong','老师提示')
  const hint=add(coach,'span')
  hint.setAttribute('aria-live','polite')
  const controls=add(host,'div','','symControls')
  const foot=add(host,'div','','symFoot')
  const next=add(foot,'button',['试着转一转','查看对应点','换个条件验证','用自己的话讲','保存讲解'][i])
  const msg=add(foot,'small');msg.role='status'
  function draw(changed){
   const a=i===0?0:i===1?r.angle||0:180
   const [x,h,o]=i>=3?[r.x??0,r.h??55,r.o??0]:[0,55,0]
   const center=[220+o,146],pts=[[273+x,132],[355+x,132],[302+x,132-h]]
   const copy=pts.map(p=>rotate(p,center,a))
   const shape=(points,c,prime)=>'<polygon points="'+points.join(' ')+'" fill="'+c+'" fill-opacity=".15" stroke="'+c+'" stroke-width="2"/>'+points.map(([u,v],j)=>
    '<circle cx="'+u+'" cy="'+v+'" r="3" fill="'+c+'"/><text x="'+u+'" y="'+(v+(v<146?-9:19))+'" fill="'+c+'">'+'ABC'[j]+prime+'</text>').join('')
   const lines=a===180?pts.map(([u,v],j)=>'<line x1="'+u+'" y1="'+v+'" x2="'+copy[j][0]+'" y2="'+copy[j][1]+'" stroke="#607e79" stroke-dasharray="5 4"/>').join(''):''
   canvas.innerHTML='<svg viewBox="0 0 440 292" role="img" aria-label="绿色原图绕 O 逆时针旋转 '+a+' 度" text-anchor="middle" font-size="15">'+lines+shape(pts,'#116859','')+(a&&a!==360?shape(copy,'#c64b19','′'):'')+'<circle cx="'+center[0]+'" cy="146" r="4" fill="#153630"/><text x="'+center[0]+'" y="136">O</text></svg>'
   const svg=canvas.firstChild
   if(i===1){
    svg.lastElementChild.previousElementSibling.setAttribute('r',5)
    canvas.classList.add('turnable')
   }
   if(i===3){
    const handles=[...svg.children].slice(3)
    handles[0].dataset.drag='x'
    handles[5].dataset.drag='h'
    handles[5].setAttribute('r',7)
    handles.at(-2).dataset.drag='o'
    handles.at(-2).setAttribute('r',7)
   }
   const dist=([u,v])=>(Math.hypot(u-center[0],v-146)/10).toFixed(1)
   read.textContent=i===0?'绿色 · 原图形　 O · 旋转中心':a+'°　'+(a===180?'AO = '+dist(pts[0])+'　OA′ = '+dist(copy[0])+'（约）':a===0||a===360?'两图重合':'绿色 · 原图　橙色 · 旋转后')
   const tips={
    0:'还没开始转，两个三角形重合。先试试 90°，看看 A 往哪边走。',
    90:'逆时针转了四分之一圈。A′ 到 O 的距离变了吗？再转 90° 试试。',
    180:'正好半圈！沿虚线从 A 走到 A′，途中经过了哪个点？比较上面的两段距离。',
    270:'已经转了四分之三圈。和 90° 时相比，A′ 在 O 的哪一侧？',
    360:'转了一整圈，A 又回到原位。点 180° 试试，半圈时 A 会落在哪里？'
   }
   const verify={
    o:'中心移动了。看 AA′ 的中点，它跟着 O 一起移动了吗？',
    x:'绿色三角形平移了。橙色三角形沿同一方向移动，还是反方向？',
    h:'你改变了三角形的高。看看 C 和 C′，O 还在它们的正中间吗？'
   }
   const text=[
    '想象一根绳子，一端固定在 O，另一端系着 A。绳子拉直转半圈，长度会变吗？',
    tips[a]||('现在转了 '+a+'°，'+(a<180?'还差 '+(180-a)+'° 就是半圈。':'已经超过半圈 '+(a-180)+'°。')+'观察 A′ 绕 O 走过的路线。'),
    '这里固定为 180°。如果只要求 AO 和 OA′ 一样长，90° 时也能做到。半圈还有什么特别之处？',
    verify[changed]||'这里固定为 180°。一次只动一个滑块，看看 O 是否始终在每对对应点的正中间。',
    r.summary?.trim()?'按你的讲法试着找 B′。同桌能确定往哪边走、走多远吗？':'先说从 A 朝哪里走，再说经过 O 后还要走多远。'
   ][i]
   if(hint.textContent!==text)hint.textContent=text
   next.disabled=i===4&&!r.summary?.trim()
   if(i===1)next.textContent=a===180?'找规律 →':'切到 180° 找规律 →'
  }
  function slider(label,key,min,max,value){
   const row=add(controls,'label',label)
   const input=add(row,'input'),out=add(row,'output',String(value))
   Object.assign(input,{type:'range',min,max,value})
   sliders[key]=input
   input.onpointerdown=remember
   input.onkeydown=e=>{if(e.key.startsWith('Arrow'))remember()}
   input.oninput=()=>{out.textContent=input.value;patch({[key]:Number(input.value)});draw(key)
    if(i===3&&(r.x||r.o||(r.h??55)!==55))recordTrial()}
   return input
  }
  const sliders={}
  let drag
  function local(e){
   return new DOMPoint(e.clientX,e.clientY).matrixTransform(canvas.firstChild.getScreenCTM().inverse())
  }
  function update(key,value){
   const input=sliders[key]
   input.value=Math.round(value);input.oninput()
  }
  canvas.onpointerdown=e=>{
   const key=i===1?'angle':e.target.dataset.drag
   if(!key||!e.isPrimary||sliders[key]?.disabled)return
   remember()
   canvas.setPointerCapture(e.pointerId)
   const {x,y}=local(e)
   drag={key,x,y,start:snapshot()[key]}
  }
  canvas.onpointermove=e=>{
   if(!drag||!canvas.hasPointerCapture(e.pointerId))return
   const {key,x,y,start}=drag,pt=local(e)
   const theta=(p,q)=>Math.atan2(146-q,p-220)*180/Math.PI
   update(key,key==='angle'?(start+theta(pt.x,pt.y)-theta(x,y)+720)%360:start+(key==='h'?y-pt.y:pt.x-x))
  }
  canvas.onlostpointercapture=()=>{drag=null}
  if(i===1){
   const angle=slider('转角 °','angle',0,360,r.angle||0)
   for(const v of [0,90,180,270,360])add(controls,'button',v+'°').onclick=()=>{if(angle.disabled)return;remember();angle.value=v;angle.oninput()}
  }
  if(i===3){
   slider('中心左右','o',-15,15,r.o??0)
   slider('图形左右','x',-24,24,r.x??0)
   slider('三角形高','h',28,92,r.h??55)
  }
  if(i===1||i===3){
   add(controls,'small',i===1?'在画布上绕 O 拖动，或使用滑块。':'横拖中心 O 或绿色三角形，上下拖动顶点 C。')
   const bar=add(controls,'div','','edits')
   function restore(values){
    patch(values)
    for(const [key,input] of Object.entries(sliders)){
     input.value=values[key];input.nextElementSibling.textContent=input.value
    }
    draw()
   }
   for(const [label,src,dst] of [['撤销',past,future],['重做',future,past]]){
    add(bar,'button',label).onclick=()=>{if(src.length){dst.push(snapshot());restore(src.pop())}}
   }
   add(bar,'button','复原').onclick=()=>{remember();restore(i===1?{...snapshot(),angle:0}:{...snapshot(),o:0,x:0,h:55})}
  }
  if(i===0||i===2||i===4){
   const key=i===0?'prediction':i===2?'finding':'summary'
   const f=add(controls,i===4?'textarea':'input')
   f.placeholder=['先猜一猜（选填）','','写下观察（选填）','','我会先连接 A 和 O，然后……'][i]
   f.setAttribute('aria-label',f.placeholder)
   f.value=r[key]||''
   f.oninput=()=>{patch({[key]:f.value});msg.textContent='';draw()}
   if(i===4){
    if(r.finding)add(controls,'p','我的观察 · '+r.finding)
    const check=add(controls,'details')
    add(check,'summary','讲完再核对')
    add(check,'p','绕 O 旋转 180° 后，O 是每对对应点连线的中点。沿 AO 越过 O，再走同样远就找到 A′。中心 O 自己保持不动。')
   }
  }
  draw()
  function recordTrial(){
   patch({samples:['转角 180° · 中心偏移 0 · 图形偏移 0 · 高 55','转角 180° · 中心偏移 '+(r.o??0)+' · 图形偏移 '+(r.x??0)+' · 高 '+(r.h??55)]})
  }
  next.onclick=()=>{
   if(i===4){save();msg.textContent='已保存到本书的实验记录';return}
   go(i+1)
  }
 }
 show()
}
