import {tools} from './engines.js'
import {projection} from './projection.js'
const line=(x,y,a,b,c='#167565')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="2"/>'
const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#d45227"/>'
const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#19473f" font-size="12">'+t+'</text>'
const axis=(x,mode)=>{
 const a=150+x*18
 let g=line(16,72,284,72)
 for(let i=-7;i<=7;i++)g+=line(150+i*18,68,150+i*18,78)+label(150+i*18,94,i)
 g+=line(150,55,a,55,'#dd6932')+dot(a,72)+label(a,38,x)
 if(mode==='温度')g+=line(150,113,a,113,x<0?'#3286ca':'#dc6932')+label(150,138,x+' ℃')
 if(mode==='相反数')g+=dot(300-a,72)+label(300-a,115,-x)
 return [g,mode==='温度'?(x===0?'正好 0 ℃':(x>0?'零上':'零下')+Math.abs(x)+' ℃'):mode==='相反数'?x+' 的相反数为 '+(-x):'距原点 '+Math.abs(x)+' 个单位，|'+x+'| = '+Math.abs(x)]
}
function graph(k,b){
 let g=''
 for(let j=-5;j<=5;j++)g+=line(150+j*14,10,150+j*14,150,j?'#e0ebe5':'#365c56')+line(80,80+j*14,220,80+j*14,j?'#e0ebe5':'#365c56')
 const dx=70
 g+='<defs><clipPath id="planeBox"><rect x="80" y="10" width="140" height="140"/></clipPath></defs><g clip-path="url(#planeBox)">'+line(150-dx,80-14*b+dx*k,150+dx,80-14*b-dx*k,'#ca5524')+'</g>'+dot(150,80-14*b)+dot(164,80-14*(k+b))+label(233,85,'x')+label(137,13,'y')+label(138,94,0)+label(165,94,1)
 return [g,'y = '+k+'x '+(b<0?'− '+(-b):'+ '+b)+' · '+(k>0?'向右上升':k<0?'向右下降':'常函数，已不是一次函数')]
}
function triangle(x,h){
 const a=Math.atan2(h,x)*180/Math.PI,b=Math.atan2(h,220-x)*180/Math.PI
 const A=Math.round(a*10)/10,B=Math.round(b*10)/10
 return [line(40,135,260,135)+line(40,135,40+x,135-h)+line(260,135,40+x,135-h)+dot(40+x,135-h)+label(40,151,A+'°')+label(260,151,B+'°')+label(40+x,124-h,(180-a-b).toFixed(1)+'°'),'三角形内角和 180°（角度显示取近似值）']
}
function squares(a,b){
 const c=Math.hypot(a,b),scale=68/(a+b)
 function square(x,y,u,v){
  const X=x+u,Y=y+v
  return '<polygon points="'+[[x,y],[X,Y],[X+v,Y-u],[x+v,y-u]].map(t=>t.join(',')).join(' ')+'" fill="#b0ddcf" stroke="#267565"/>'+label(x+(u+v)/2,y+(v-u)/2+4,Math.round((u*u+v*v)/scale**2))
 }
 const A=a*scale,B=b*scale
 return [square(145,85,0,-B)+square(145,85-B,A,B)+square(145+A,85,-A,0)+line(145,80,150,80)+line(150,80,150,85),a+'² + '+b+'² = '+(a*a+b*b)+'，斜边长 ≈ '+c.toFixed(2)]
}
function balance(x,d){
 const left=2*x+4+d,right=12+d,h=(left-right)*3
 return [line(150,72,150,140)+line(120,140,180,140)+line(60,72+h,240,72-h)+dot(150,72)+label(60,57+h,'2x + '+(4+d)+' = '+left)+label(240,57-h,right)+line(32,79+h,88,79+h,'#ce5427')+line(212,79-h,268,79-h,'#ce5427'),left===right?'平衡！此时 x = 4':left>right?'左边更重，试着减小 x':'右边更重，试着增大 x']
}
const slider=(label,min,max,start)=>[label,min,max,start]
const point=[slider('位置',-7,7,-3)]
// Concept, prompt, explanation, example, check for a missing idea, controls and diagram.
export const labs=[
 ['温度',/正数|负数|温度|海拔/,'从零下走到零上，经过哪个数？','约定零点和正方向后，符号表示方向，数字的绝对值表示大小。0 既不是正数也不是负数。','零下 2 ℃ 写成 −2 ℃。',/方向|零点|零上|零下|正方向/,'说清零点和正方向。',point,axis],
 ['数轴',/数轴|有理数|^实数$/,'向右移动时数怎样变化？','数轴有原点、正方向和单位长度。正方向向右时，越靠右的点表示的数越大。有理数可以写成两个整数之比，分母不能为零。','−2 在 −5 右边，所以 −2 更大。',/原点|单位长度|整数之比|分母/,'说明刻度的单位，或者说明整数之比的分母限制。',point,axis],
 ['相反数',/相反数/,'把点沿原点对折，会落在哪里？','两个数互为相反数，它们关于原点对称，和为零。0 的相反数仍是 0。','−3 和 3 相加得 0。',/对称|和为零|和为0|相加/,'为什么两个数相加为零？',point,axis],
 ['绝对值',/绝对值/,'把点移到原点另一侧，距离一定改变吗？','绝对值是数轴上的点到原点的距离。距离非负，零的绝对值是零。','当 a = 1，|a − 3| = |−2| = 2。',/距离|相距/,'“去掉负号”无法直接处理 |a − 3|。令 a = 1，想想它离原点多远。',point,axis],
 ['方程天平',/一元一次方程|等式|移项/,'怎样让 2x + 4 = 12？平衡后两边同时减 4 呢？','等式两边同时加减同一个数，等式仍然成立。代回原式能检查解。','两边减 4 得 2x = 8，再同时除以 2。',/两边|同时|代回/,'解释为什么左右两边必须同时操作。',[slider('x',0,8,2),slider('两边同加',-4,4,0)],balance],
 ['一次函数',/一次函数|函数图|正比例函数/,'把 k 变成负数，图像朝哪边倾斜？','在 y = kx + b 中，k 不为零。x 每增加 1，y 改变 k，b 是图像与纵轴交点的纵坐标。','水箱已有 3 升水，每分钟注入 2 升，x 分钟后有 2x + 3 升。',/斜率|增|减|变化/,'说说 x 增加 1 时，y 会发生什么变化。',[slider('斜率 k',-3,3,2),slider('截距 b',-3,3,1)],graph],
 ['三角形',/三角形|^内角和$/,'移动顶点，三个角的和会变吗？','在平面上，过一个顶点作对边的平行线，利用内错角相等，可把三个角拼成一个平角。','两个角分别为 40° 和 60°，第三个角为 80°。',/平角|平行|180/,'三个角怎样拼成平角？',[slider('顶点横移',10,210,75),slider('高',20,103,85)],triangle],
 ['勾股定理',/勾股|直角三角形/,'改变两条直角边，比较三个正方形的面积。','直角三角形两条直角边的平方和等于斜边的平方。先找直角，再找它对面的斜边。','直角边为 3、4，斜边平方是 25，斜边为 5。',/直角/,'这个关系能用于任意三角形吗？请明确直角条件。',[slider('直角边 a',2,7,3),slider('直角边 b',2,7,4)],squares],
 ['拼面积',/因式分解|提公因式|分配律/,'两块地有相同的高，合起来后面积怎么写？','把两个乘积中共有的因数提出，剩下的两项相加。展开后要能回到原式。','3x + 12 = 3(x + 4)。',/相同|共有|公因|分配律/,'两块长方形的哪条边相同？',[slider('高 a',2,6,3),slider('宽 x',1,8,5)],(a,x)=>{
  const y=137-18*a,w=18*x
  return ['<rect x="35" y="'+y+'" width="'+w+'" height="'+18*a+'" fill="#abe3ce"/><rect x="'+(35+w)+'" y="'+y+'" width="72" height="'+18*a+'" fill="#f5c872"/>'+label(20,y+9*a,a)+label(35+w/2,151,x)+label(71+w,151,4)+label(35+w/2,y+9*a,a*x)+label(71+w,y+9*a,4*a),a+' × '+x+' + '+4*a+' = '+a+' × ('+x+' + 4)']
 }],
 ['平均数',/平均数|中位数|数据的分析/,'只改变最后一个数，平均数和中位数哪个更容易受影响？','平均数是总和除以个数。中位数要先排序，奇数个数据取中间一个。','2、4、6 的平均数和中位数都是 4。',/总和|排序|中间|平均分/,'先排序取中间值，再看所有数据的和。',[slider('第五个数',1,20,14)],x=>{
  const values=[2,4,5,6,x],mean=(17+x)/5
  return [values.map((v,i)=>'<rect x="'+(31+i*52)+'" y="'+(132-v*5)+'" width="28" height="'+v*5+'" fill="#94d4bc"/>'+label(45+i*52,148,v)).join('')+line(18,132-mean*5,281,132-mean*5,'#ca5326'),'平均数 '+mean+' · 中位数 '+values.sort((a,b)=>a-b)[2]]
 }],
 ['概率',/概率|频率|随机事件/,'投掷次数增多，正面频率会一直更接近一半吗？','公平硬币每次出现正面的概率都是 1/2。正面频率是正面次数除以总次数，短期内可能偏离一半。','投 10 次有 6 次正面，频率是 0.6，下次正面概率仍为 0.5。',/频率|次数|独立/,'分清实际频率和下一次的概率。',[],null]
]
labs.push(...tools)
export const matchLab=name=>{
 const key=name.normalize('NFKC').replace(/\s/g,'')
 const special=labs.find(l=>key===l[0])
 if(special)return special
 return labs.findLast(l=>l[1].test(key))
}
export function experiment(host,lab){
 if(lab[0]==="平行投影"||lab[0]==="中心投影")return projection(host,lab[0]==="中心投影")
 let total=0,heads=0
 host.innerHTML='<div class="plot"></div><div class="knobs"></div><p></p>'
 const knobs=host.querySelector('.knobs')
 function paint(){
  const args=Array.from(knobs.querySelectorAll('input'),input=>{input.nextSibling.textContent=input.value;return +input.value})
  const [svg,result]=lab[8]?(lab[8]===axis?axis(args[0],lab[0]):lab[8](...args)):[line(25,80,275,80)+line(150,60,150,100,'#da642f')+label(150,46,'理论概率 0.5')+label(25,105,0)+label(275,105,1)+(total?dot(25+250*heads/total,80):''),total?'正面 '+heads+' / '+total+'，频率 '+(heads/total).toFixed(3):'投一次试试']
  host.querySelector('.plot').innerHTML='<svg viewBox="0 0 300 160" width="100%" role="img" aria-label="'+lab[0]+'">'+svg+'</svg><strong>'+result+'</strong>'
 }
 for(const [name,min,max,val] of lab[7])knobs.insertAdjacentHTML('beforeend','<label>'+name+'<input type="range" min="'+min+'" max="'+max+'" value="'+val+'"><output></output></label>')
 const plot=host.querySelector('.plot')
 if(['三角形','数轴','相反数','绝对值','温度'].includes(lab[0])){
  plot.style.touchAction='none';plot.style.cursor='grab'
  function move(e){
   const svg=plot.querySelector('svg')
   const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   const inputs=knobs.querySelectorAll('input')
   inputs[0].value=Math.round(inputs.length===2?x-40:(x-150)/18)
   if(inputs.length===2)inputs[1].value=Math.round(135-y)
   paint()
  }
  plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);move(e)}
  plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))move(e)}
 }
 if(lab[0]==='四边形'){
  const input=knobs.querySelectorAll('input')[2]
  let start
  plot.style.touchAction='none'
  plot.style.cursor='ew-resize'
  const localX=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.querySelector('svg').getScreenCTM().inverse()).x
  plot.onpointerdown=e=>{
   if(!e.isPrimary||!e.target.closest('svg'))return
   plot.setPointerCapture(e.pointerId)
   start={x:localX(e),value:Number(input.value)}
  }
  plot.onpointermove=e=>{
   if(!start||!plot.hasPointerCapture(e.pointerId))return
   input.value=Math.round(start.value+(localX(e)-start.x)/20)
   paint()
  }
 }
 knobs.oninput=paint
 if(!lab[8])for(const count of [1,100,1000,0]){
  const b=document.createElement('button');b.textContent=count?'投 '+count+' 次':'清零'
  b.onclick=()=>{if(!count)heads=total=0;for(let i=0;i<count;i++)heads+=Math.random()<.5?1:0;total+=count;paint()};knobs.append(b)
 }
 host.querySelector('p').textContent=lab[0]==='四边形'?'左右拖动图形，保持底和高不变，观察面积。':'试两组数，再用自己的话解释变化。'
 paint()
}
