const rad=Math.PI/180
const sin=a=>Math.sin(a*rad),cos=a=>Math.cos(a*rad)
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
export function project({length=5,tilt=35,sun=55,az=180,center=false,height=14,parallel=false}={}){
 const source=[-4,-2,height],dir=[cos(az)*cos(sun),sin(az)*cos(sun),-sin(sun)]
 const hit=p=>{
  const v=center?add(p,source,-1):dir
  return add(p,v,-p[2]/v[2])
 }
 const rods=(parallel?[0,2]:[0]).map(y=>{
  const a=[0,y,1],b=[length*cos(tilt),y,1+length*sin(tilt)]
  const u=hit(a),v=hit(b)
  return {a,b,u,v,shadow:distance(u,v)}
 })
 return {rods,source,dir}
}
function scene(state){
 const {rods,source,dir}=project(state)
 const {yaw,pitch,center}=state
 function view([x,y,z]){
  return [cos(yaw)*x-sin(yaw)*y,sin(pitch)*(sin(yaw)*x+cos(yaw)*y)-cos(pitch)*z]
 }
 const pts=rods.flatMap(({a,b,u,v})=>[a,b,u,v])
 const extent=(i,fn)=>fn(...pts.map(p=>p[i]))
 const x0=extent(0,Math.min)-1,x1=extent(0,Math.max)+1,y0=extent(1,Math.min)-2,y1=extent(1,Math.max)+2
 const floor=[[x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0]]
 const bounds=[...pts,...floor,...(center?[source]:rods.flatMap(r=>[add(r.a,dir,-1.4),add(r.b,dir,-1.4)]))].map(view)
 const range=i=>[Math.min(...bounds.map(p=>p[i])),Math.max(...bounds.map(p=>p[i]))]
 const [l,r]=range(0),[t,bottom]=range(1),scale=Math.min(308/(r-l),205/(bottom-t))
 const xy=p=>{const [x,y]=view(p);return [180+scale*(x-(l+r)/2),130+scale*(y-(t+bottom)/2)]}
 const stroke=(a,b,c,w,dash='')=>{
  const [x,y]=xy(a),[u,v]=xy(b)
  return '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+dash+'"/>'
 }
 function point(p,c,label='',offset=-11,size=4){
  const [x,y]=xy(p)
  return '<circle cx="'+x+'" cy="'+y+'" r="'+size+'" fill="'+c+'" stroke="white" stroke-width="1.4"/><text x="'+(x+6)+'" y="'+(y+offset)+'" font-size="13" font-weight="bold" fill="'+c+'" paint-order="stroke" stroke="#fff" stroke-width="3">'+label+'</text>'
 }
 let svg='<polygon points="'+floor.map(p=>xy(p).join(',')).join(' ')+'" fill="#e3f1ea" stroke="#98bfae"/>'
 for(let x=Math.ceil(x0);x<x1;x++)svg+=stroke([x,y0,0],[x,y1,0],'#c0dcd1',.8)
 for(let y=Math.ceil(y0);y<y1;y++)svg+=stroke([x0,y,0],[x1,y,0],'#c0dcd1',.8)
 const ink='#124e48',orange='#bc501d'
 rods.forEach(({a,b,u,v,shadow},j)=>{
  svg+=stroke(u,v,ink,6)
  const [A,B]=j?['C','D']:['A','B']
  svg+=point(u,ink,shadow<1e-7?A+'′='+B+'′':A+'′',17)
  if(shadow>1e-7)svg+=point(v,ink,B+'′',17)
  for(const [p,q] of [[a,u],[b,v]]){
   const start=center?source:add(p,dir,-1.4)
   svg+=stroke(start,q,'#348aba',1.6,'5 3')
   const [x,y]=xy(start),[X,Y]=xy(q)
   svg+='<path d="M-6 -3 L1 0 L-6 3Z" fill="#348aba" transform="translate('+(x+.74*(X-x))+' '+(y+.74*(Y-y))+') rotate('+Math.atan2(Y-y,X-x)/rad+')"/>'
  }
  svg+=stroke(a,b,orange,5)+stroke(a,b,'#ffb069',2)+point(a,orange,A)+point(b,orange,B)
 })
 if(center)svg+=point(source,'#ce7d0f','S',-8,7)
 return svg
}
export function projection(host,center){
 const initial={length:5,tilt:35,sun:55,az:180,height:14,yaw:-23,pitch:29,parallel:false,center}
 const s={...initial}
 host.innerHTML='<div class="sunKey"><span>● 竹竿 AB</span><span>● 影子 A′B′</span></div><div class="plot shadowScene"><svg width="100%" viewBox="0 0 360 260" role="img" aria-label="可旋转的竹竿与投影面"></svg><strong></strong></div><small>拖动画面旋转视角 · 长度单位为米</small><div class="presets"></div><div class="knobs"></div>'
 const plot=host.querySelector('.plot'),controls=host.querySelector('.knobs'),inputs=[]
 function paint(){
  const len=project(s).rods[0].shadow
  plot.querySelector('svg').innerHTML=scene(s)
  plot.querySelector('strong').textContent='竿长 '+s.length+' m · 影长 '+len.toFixed(2)+' m · '+(len<1e-7?'缩成一点':Math.abs(len-s.length)<1e-7?'等长':len>s.length?'更长':'更短')
  for(const [key,input,unit] of inputs){input.value=s[key];input.nextSibling.textContent=s[key]+unit}
 }
 function control(key,name,min,max,unit='°'){
  const label=document.createElement('label')
  label.innerHTML=name+'<input type="range" min="'+min+'" max="'+max+'"><output></output>'
  const input=label.querySelector('input');input.oninput=()=>{s[key]=+input.value;paint()}
  inputs.push([key,input,unit]);controls.append(label)
 }
 if(center)control('height','灯高',11,24,'m')
 else{control('sun','光线仰角',15,90);control('az','照射方位',0,360)}
 control('tilt','竹竿倾角',0,90);control('length','竹竿长度',1,8,'m')
 const menu=host.querySelector('.presets')
 function preset(name,action){
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>{action();paint()};menu.append(b)
 }
 if(!center){
  preset('正投影',()=>Object.assign(s,{sun:90,tilt:35}))
  preset('投成点',()=>Object.assign(s,{az:180,tilt:45,sun:45}))
  preset('等长',()=>Object.assign(s,{tilt:0,sun:60}))
  preset('长影',()=>Object.assign(s,{az:0,tilt:65,sun:25}))
 }
 preset('双竿对照',()=>{s.parallel=!s.parallel})
 preset('俯视',()=>Object.assign(s,{yaw:0,pitch:90}))
 preset('重置',()=>Object.assign(s,initial))
 const canvas=plot.querySelector('svg')
 let start
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,s.yaw,s.pitch]}
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  s.yaw=start[2]+.7*(e.clientX-start[0]);s.pitch=Math.max(5,Math.min(90,start[3]+.5*(e.clientY-start[1])));paint()
 }
 paint()
}
