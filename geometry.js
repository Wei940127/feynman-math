const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
// Look for a clean triangular outline. Require pixel support on all three sides.
export function corners(canvas){
 const c=document.createElement('canvas');c.width=320;c.height=220
 const ctx=c.getContext('2d',{willReadFrequently:true}),points=[]
 const scale=Math.min(320/canvas.width,220/canvas.height)
 ctx.drawImage(canvas,(320-canvas.width*scale)/2,(220-canvas.height*scale)/2,canvas.width*scale,canvas.height*scale)
 const pix=ctx.getImageData(0,0,320,220).data
 const dark=(x,y)=>{const i=4*(320*y+x);return pix[i+3]>80&&pix[i]+pix[i+1]+pix[i+2]<620}
 for(let y=0;y<220;y++)for(let x=0;x<320;x++)if(dark(x,y))points.push({x,y})
 if(points.length<70)return
 const far=score=>points.reduce((a,b)=>score(a)>score(b)?a:b)
 const a=far(p=>dist(p,points[0])),b=far(p=>dist(p,a)),v=far(p=>Math.abs(cross(a,b,p)))
 if(Math.abs(cross(a,b,v))<1500)return
 for(const [u,w] of [[a,b],[a,v],[b,v]]){
  let n=0
  for(let i=1;i<=40;i++){
   const x=Math.round(u.x+(w.x-u.x)*i/40),y=Math.round(u.y+(w.y-u.y)*i/40)
   let found=false
   for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)if(dark(x+dx,y+dy))found=true
   if(found)n++
  }
  if(n<32)return
 }
 return [a,b,v]
}
export function geometry(parent,session,save,source){
 const tool=document.createElement('details');tool.className='mathTool shapeTool'
 tool.innerHTML='<summary>几何画板 · 拖动与测量</summary><div><select aria-label="几何约束"><option>自由三角形</option><option>直角三角形</option><option>等腰三角形</option><option>平行四边形</option><option>圆与半径</option></select><p></p><svg viewBox="0 0 320 220"></svg><strong></strong><div><button>隐藏测量</button><button>重置</button><button>隐藏底图</button></div></div>'
 parent.append(tool)
 const svg=tool.querySelector('svg'),select=tool.querySelector('select'),info=tool.querySelector('strong'),[hide,reset,bg]=tool.querySelectorAll('button')
 const fixed=[{x:90,y:167},{x:223,y:167},{x:128,y:47}]
 const defaults=source&&corners(source)
 const start=defaults||fixed
 const base=source?.toDataURL()
 let pts=structuredClone(session.geo?.pts||start),active=-1,photo=!!source
 select.selectedIndex=session.geo?.mode||0
 tool.querySelector('p').textContent=(defaults?'已尝试定位三角形，请校准顶点。':source?'请将三个点拖到原图对应位置。':'拖动橙色点，观察形状与数值。')+'画板 20 格为 1 单位。'
 function update(){
  const [a,b,c]=pts,mode=select.selectedIndex
  if(mode===1){b.y=a.y;c.x=a.x}
  if(mode===2){b.y=a.y;c.x=(a.x+b.x)/2}
  const v=[a,b,c]
  if(mode===3)v.push({x:a.x+c.x-b.x,y:a.y+c.y-b.y})
  const round=mode===4
  if(round)v.pop()
  const points=v.map(p=>p.x+','+p.y).join(' ')
  const u=dist(a,b)
  svg.innerHTML=(photo?'<image width="320" height="220" opacity=".42" href="'+base+'"/>':'')+
   '<g stroke="#186755" stroke-width="2" fill="#2285661a">'+(round?'<circle cx="'+a.x+'" cy="'+a.y+'" r="'+u+'"/><polyline points="'+points+'"/>':'<polygon points="'+points+'"/>')+'</g>'+
   v.map(({x,y},i)=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+(i<3?'#df632c':'#156858')+'"/><text x="'+Math.max(3,Math.min(x+8,306))+'" y="'+(y<18?y+20:y-8)+'">'+'ABCD'[i]+'</text>').join('')
  const ang=Math.atan2(Math.abs(cross(a,b,c)),(b.x-a.x)*(c.x-a.x)+(b.y-a.y)*(c.y-a.y))*180/Math.PI
  info.textContent=round?'半径 '+(u/20).toFixed(2)+' · 面积 '+(Math.PI*u*u/400).toFixed(2):
   'AB '+(u/20).toFixed(2)+' · BC '+(dist(b,c)/20).toFixed(2)+' · 面积 '+(Math.abs(cross(a,b,c))/(mode===3?400:800)).toFixed(2)+(mode!==3&&u&&dist(a,c)?' · ∠A '+ang.toFixed(1)+'°':'')
 }
 function keep(){session.geo={pts:structuredClone(pts),mode:select.selectedIndex};save()}
 const pos=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 svg.onpointerdown=e=>{
  const p=pos(e)
  active=pts.findIndex((q,i)=>(i<2||select.selectedIndex!==4)&&dist(p,q)<19)
  if(active>=0)svg.setPointerCapture(e.pointerId)
 }
 svg.onpointermove=e=>{
  if(active<0||!svg.hasPointerCapture(e.pointerId))return
  const p=pos(e)
  pts[active]={x:Math.max(5,Math.min(315,p.x)),y:Math.max(5,Math.min(215,p.y))};update()
 }
 svg.onpointerup=svg.onpointercancel=()=>{active=-1;keep()}
 select.onchange=()=>{pts=structuredClone(fixed);if(select.selectedIndex===3)pts[2].x=244;if(select.selectedIndex===4)pts=[{x:160,y:110},{x:220,y:90},fixed[2]];update();keep()}
 hide.onclick=()=>{info.hidden=!info.hidden;hide.textContent=info.hidden?'显示测量':'隐藏测量'}
 reset.onclick=()=>{select.selectedIndex=0;pts=structuredClone(start);update();keep()}
 bg.hidden=!source;bg.onclick=()=>{photo=!photo;bg.textContent=photo?'隐藏底图':'显示底图';update()}
 update()
}
