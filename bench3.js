const round=x=>Number(x.toFixed(3))
const controls=[
 ['有理数',/有理数|数轴|负数|相反数/,[['温度',-8,8,-2],['变化',-5,5,4]]],
 ['分数',/分数|分母/,[['分子',0,12,3],['分母',1,12,4]]],
 ['一元一次方程',/方程|等式/,[['系数',1,6,2],['常数',-5,5,1],['右侧',0,18,9],['试填 x',-5,18,3]]],
 ['因式分解',/因式|多项式|代数式/,[['边长 x',1,8,4],['增加 a',1,6,2],['增加 b',1,6,3]]],
 ['一次函数',/一次函数|正比例函数|斜率/,[['斜率 k',-4,4,2],['截距 b',0,8,1],['时间 x',0,6,2]]],
 ['二次函数',/二次函数|抛物线/,[['二次项 a',-3,3,-1],['一次项 b',-5,8,4],['常数 c',0,6,1],['时间 x',0,6,2]]],
 ['三角形',/三角形|勾股/,[['底',2,10,6],['高',1,7,4],['顶点横坐标',0,10,2]]],
 ['圆',/圆|半径|弧/,[['半径',1,9,4],['圆心横坐标',-4,4,0]]],
 ['概率',/概率|频率|随机/,[['红球',1,9,3],['蓝球',1,9,5]]],
 ['中心对称',/中心对称|旋转/,[['横坐标',-6,6,4],['纵坐标',-4,4,2],['转角',0,360,180]]]
]
const line=(x,y,u,v)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="#357568" stroke-width="2"/>'
const rect=(x,y,w,h,color='#d1e9dd')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'" stroke="#276b59"/>'
const dot=(x,y,r=5,c='#db622b')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const tag=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#134f41" font-size="13">'+t+'</text>'
const sign=x=>x<0?' − '+Math.abs(x):' + '+x
export function model(i,[a,b,c,d],trials=[]){
 let eq,svg='',story,head=['输入','结果'],rows=[]
 if(i===0){
  eq=a+sign(b)+' = '+(a+b);story='气温从 '+a+'℃ '+(b<0?'下降':'上升')+Math.abs(b)+'℃。观察终点是否跨过零。'
  svg=line(20,100,380,100)
  for(let j=-14;j<=14;j++)svg+=line(200+12*j,95,200+12*j,105)+(j%2?'':tag(200+12*j,124,j))
  svg+=line(200+a*12,78,200+(a+b)*12,78)+dot(200+a*12,78,6,'#166858')+dot(200+(a+b)*12,78)+tag(200+(a+b)*12,58,a+b)
  rows=[['起点',a],['变化',b],['终点',a+b]]
 }else if(i===1){
  eq=a+' / '+b+' ≈ '+round(a/b);story='每块巧克力分成 '+b+' 格，取 '+a+' 格，需要几块？'
  const n=Math.max(1,Math.ceil(a/b)),h=158/n
  for(let k=0;k<n*b;k++)svg+=rect(36+k%b*328/b,18+Math.floor(k/b)*h,328/b,h-4,k<a?'#58b29a':'#fff')
  rows=[['整块',Math.floor(a/b)],['余下格数',a%b],['每格',1+'/'+b]]
 }else if(i===2){
  const left=a*d+b,tilt=Math.sign(left-c)*24
  eq=a+'x'+sign(b)+' = '+c;story='天平表示两边数值的大小。左边较大就向左倾斜。试着让它平衡。'
  svg=line(200,55,200,166)+line(90,100+tilt,310,100-tilt)+tag(90,83+tilt,left)+tag(310,83-tilt,c)+tag(200,190,left===c?'平衡':'差值 '+(left-c))
  rows=[['代入 x',d],['左边',left],['右边',c],['解',(c-b)+' / '+a]]
 }else if(i===3){
  eq='(x + '+b+')(x + '+c+') = x² + '+(b+c)+'x + '+b*c;story='长方形的两条边分别增加 '+b+' 和 '+c+'。用四块面积核对展开式。'
  const s=170/(a+Math.max(b,c))
  for(const [x,y,w,h,t,color] of [[0,0,a,a,'x²','#d1e9dd'],[a,0,b,a,b+'x','#ffe2b3'],[0,a,a,c,c+'x','#ffe2b3'],[a,a,b,c,b*c,'#eab9ac']])svg+=rect(110+x*s,14+y*s,w*s,h*s,color)+tag(110+(x+w/2)*s,18+(y+h/2)*s,t)
  rows=[['x²',a*a],['一次项',(b+c)*a],['常数',b*c],['总面积',(a+b)*(a+c)]]
 }else if(i===4||i===5){
  const [u,v,w,x]=i===4?[0,a,b,c]:[a,b,c,d],fn=t=>u*t*t+v*t+w
  eq='y = '+(u?u+'x²'+sign(v):String(v))+'x'+sign(w)
  story=i===4?'水箱起初有 '+w+' 升，每分钟'+(v<0?'流出':'注入')+Math.abs(v)+' 升。负数部分超出这个情境。':'把 y 看作物体高度，x 是时间。仅开口向下且落地前可模拟重力下的抛物运动。'
  if(!u&&!v)story+=' 此时为常函数。'
  if(i===5&&!u)story+=' 二次项为零，图像退化成直线。'
  const scale=72/Math.max(1,...Array.from({length:81},(_,j)=>Math.abs(fn(j/10-2))))
  const X=t=>118+41*t,Y=t=>100-scale*fn(t)
  svg=line(24,100,377,100)+line(118,12,118,185)+tag(384,96,'x')+tag(110,12,'y')
  for(let j=-2;j<=6;j++)svg+=tag(X(j),116,j)
  for(let j=-20;j<60;j++)svg+=line(X(j/10),Y(j/10),X((j+1)/10),Y((j+1)/10))
  svg+=dot(X(x),Y(x))+tag(Math.min(337,X(x)),Y(x)-11,'('+x+', '+fn(x)+')')
  head=['x','y'];rows=Array.from({length:7},(_,j)=>[j,fn(j)])
  if(u)rows.push(['顶点横坐标',round(-v/(2*u))])
 }else if(i===6){
  eq='S = '+a+' × '+b+' ÷ 2 = '+a*b/2;story='三角形帐篷的底和高不变时，移动顶点，面积会变吗？'
  svg=line(50,168,50+20*a,168)+line(50,168,50+20*c,168-20*b)+line(50+20*a,168,50+20*c,168-20*b)+line(50+20*c,168-20*b,50+20*c,168)+tag(50+a*10,188,a)
  rows=[['底',a],['高',b],['左边长',round(Math.hypot(c,b))],['右边长',round(Math.hypot(a-c,b))],['面积',a*b/2]]
 }else if(i===7){
  const x=200+18*b
  eq='C = '+2*a+'π，S = '+a*a+'π';story='移动轮子的中心，比较轮子转一圈的路程。竖线和半径垂直，是圆的切线。'
  svg=dot(x,100,9*a,'#c7e5d7')+dot(x,100)+line(x,100,x+9*a,100)+line(x+9*a,8,x+9*a,192)+tag(x,88,'r = '+a)
  rows=[['半径',a],['直径',2*a],['周长约',round(2*Math.PI*a)],['面积约',round(Math.PI*a*a)]]
 }else if(i===9){
  const angle=c*Math.PI/180,x=round(a*Math.cos(angle)-b*Math.sin(angle)),y=round(a*Math.sin(angle)+b*Math.cos(angle))
  eq=c===180?'(x, y) → (−x, −y)':'绕原点逆时针转 '+c+'°'
  story='把 A 想成钟面上的一个标记。转半圈时，A 和 A′ 的中点在哪里？'
  svg=line(80,100,320,100)+line(200,8,200,192)+line(200+a*11,100-b*11,200+x*11,100-y*11)+dot(200,100,3,'#193b34')+dot(200+a*11,100-b*11,5,'#247e62')+dot(200+x*11,100-y*11)+tag(200+a*11,90-b*11,'A')+tag(200+x*11,115-y*11,'A′')
  rows=[['A',a+', '+b],['A′',x+', '+y],['中点',round((a+x)/2)+', '+round((b+y)/2)]]
 }else{
  eq='P(红球) = '+a+' / '+(a+b);story='每次摸出一球，记录颜色后放回。改变球数会重新统计。'
  for(let j=0;j<a+b;j++)svg+=dot(40+j%9*40,50+Math.floor(j/9)*40,15,j<a?'#ce6046':'#528cbd')
  const red=trials.filter(Boolean).length
  svg+=rect(40,134,320,22,'#528cbd')+rect(40,134,320*a/(a+b),22,'#ce6046')+tag(200,180,'理论比例')
  rows=[['总次数',trials.length],['红球次数',red],['实际频率',trials.length?round(red/trials.length):'待抽取'],['理论概率',round(a/(a+b))]]
 }
 return {eq,story,rows,head,svg}
}
export function bench(name='一次函数'){
 const dlg=document.createElement('dialog');dlg.className='portfolio v3'
 dlg.innerHTML='<div class="folioBar"><h2>数学工作台</h2><button>返回 ×</button></div><select aria-label="数学模型"></select><div class="vGrid"><section><h2 class="mathReadout"></h2><svg viewBox="0 0 400 200" role="img"></svg><div class="sliders"></div></section><section><h3>生活情境</h3><p></p><table></table></section></div>'
 document.body.append(dlg);dlg.onclose=()=>dlg.remove()
 const $=s=>dlg.querySelector(s)
 $('button').onclick=()=>dlg.close()
 for(const [title] of controls)$('select').add(new Option(title))
 const found=controls.findIndex(([title,re])=>name===title||re.test(name))
 $('select').selectedIndex=found<0?4:found
 function reset(){
  const i=$('select').selectedIndex,box=$('.sliders'),trials=[]
  box.replaceChildren()
  const fields=controls[i][2].map(([title,min,max,value])=>{
   const label=document.createElement('label'),f=document.createElement('input')
   label.textContent=title;Object.assign(f,{type:'range',min,max,value});f.oninput=()=>{trials.length=0;draw()}
   label.append(f,document.createElement('output'));box.append(label);return f
  })
  if(i===8)for(const count of [1,100,0]){
   const b=document.createElement('button');b.textContent=count?'摸 '+count+' 次':'清零'
   b.onclick=()=>{for(let j=0;j<count;j++)trials.push(Math.random()<+fields[0].value/(+fields[0].value + +fields[1].value));if(!count)trials.length=0;draw()};box.append(b)
  }
  function draw(){
   const {eq,story,rows,head,svg}=model(i,fields.map(f=>{f.nextSibling.textContent=f.value;return +f.value}),trials)
   $('.mathReadout').textContent=eq;$('svg').innerHTML=svg;$('svg').setAttribute('aria-label',eq);$('p').textContent=story
   $('table').innerHTML=[head,...rows].map(([x,y])=>'<tr'+(head[0]==='x'&&x===+fields.at(-1).value?' class="nowX"':'')+'><td>'+x+'</td><td>'+y+'</td></tr>').join('')
  }
  draw()
 }
 $('select').onchange=reset;reset();dlg.showModal()
}
