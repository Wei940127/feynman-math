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
  const nav=add(host,'div','','symNav')
  stages.forEach((s,j)=>{
   const b=add(nav,'button',(j+1)+' '+s)
   b.setAttribute('aria-pressed',i===j)
   b.disabled=j>(r.reached||0)
   b.onclick=()=>{patch({step:j});show()}
  })
  add(host,'strong',[
   '找到绿色三角形和中心 O。绕 O 转半圈，A 会落在哪里？',
   '拖动转角，试着转到半圈。观察橙色的 A′。',
   '沿虚线看三对顶点。它们的连线经过哪里？O 把每条线分成了怎样的两段？',
   '换一个条件再试。移动 O、平移三角形或改变形状，刚才的规律还成立吗？',
   '假如同桌没见过这幅图，你会怎样告诉他如何找到 A′？'
  ][i],'observe')
  const canvas=add(host,'div','','symCanvas')
  const read=add(host,'div','','symRead')
  const controls=add(host,'div','','symControls')
  const foot=add(host,'div','','symFoot')
  const next=add(foot,'button',['试着转一转','查看对应点','换个条件验证','用自己的话讲','保存讲解'][i])
  const msg=add(foot,'small');msg.role='status'
  function draw(){
   const a=i===0?0:i===1?r.angle||0:180
   const [x,h,o]=i>=3?[r.x??0,r.h??55,r.o??0]:[0,55,0]
   const center=[220+o,146],pts=[[273+x,132],[355+x,132],[302+x,132-h]]
   const copy=pts.map(p=>rotate(p,center,a))
   const shape=(points,c,prime)=>'<polygon points="'+points.join(' ')+'" fill="'+c+'" fill-opacity=".15" stroke="'+c+'" stroke-width="2"/>'+points.map(([u,v],j)=>
    '<circle cx="'+u+'" cy="'+v+'" r="3" fill="'+c+'"/><text x="'+u+'" y="'+(v+(v<146?-9:19))+'" fill="'+c+'">'+'ABC'[j]+prime+'</text>').join('')
   const lines=a===180?pts.map(([u,v],j)=>'<line x1="'+u+'" y1="'+v+'" x2="'+copy[j][0]+'" y2="'+copy[j][1]+'" stroke="#607e79" stroke-dasharray="5 4"/>').join(''):''
   canvas.innerHTML='<svg viewBox="0 0 440 292" role="img" aria-label="绿色原图绕 O 逆时针旋转 '+a+' 度" text-anchor="middle" font-size="15">'+lines+shape(pts,'#116859','')+(a&&a!==360?shape(copy,'#c64b19','′'):'')+'<circle cx="'+center[0]+'" cy="146" r="4" fill="#153630"/><text x="'+center[0]+'" y="136">O</text></svg>'
   const dist=([u,v])=>(Math.hypot(u-center[0],v-146)/10).toFixed(1)
   read.textContent=i===0?'绿色 · 原图形　 O · 旋转中心':a+'°　'+(a===180?'AO = '+dist(pts[0])+'　OA′ = '+dist(copy[0])+'（约）':a===0||a===360?'两图重合':'绿色 · 原图　橙色 · 旋转后')
   next.disabled=i===1&&a!==180||i===3&&!x&&!o&&h===55||i===4&&!r.summary?.trim()
  }
  function slider(label,key,min,max,value){
   const row=add(controls,'label',label)
   const input=add(row,'input'),out=add(row,'output',String(value))
   Object.assign(input,{type:'range',min,max,value})
   input.oninput=()=>{out.textContent=input.value;patch({[key]:Number(input.value)});draw()}
   return input
  }
  if(i===1){
   const angle=slider('转角 °','angle',0,360,r.angle||0)
   for(const v of [0,90,180,270,360])add(controls,'button',v+'°').onclick=()=>{angle.value=v;angle.oninput()}
  }
  if(i===3){
   slider('中心左右','o',-15,15,r.o??0)
   slider('图形左右','x',-24,24,r.x??0)
   slider('三角形高','h',28,92,r.h??55)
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
  next.onclick=()=>{
   if(i===4){save();msg.textContent='已保存到本书的实验记录';return}
   if(i===3)patch({samples:['转角 180° · 中心偏移 0 · 图形偏移 0 · 高 55','转角 180° · 中心偏移 '+(r.o??0)+' · 图形偏移 '+(r.x??0)+' · 高 '+(r.h??55)]})
   patch({step:i+1,reached:Math.max(i+1,r.reached||0)});show()
  }
 }
 show()
}
