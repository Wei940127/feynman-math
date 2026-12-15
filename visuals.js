const questions=[
 ['都是 3 厘米，怎么记才分得清？','水库管理员约定，上涨记作正。下降该怎么记？',['+3 厘米','−3 厘米','0 厘米'],1,'下降与上涨方向相反，记作 −3 厘米。','先看箭头，下降和上涨的方向相反。'],
 ['这四个数，能分进哪两个抽屉？','按数值分，哪一个和 −2 一样是整数？',['25%','0.5','0'],2,'0 和 −2 都是整数。另两个数可以写成 1/2 和 1/4。','把小数、百分数先换成分数试试。'],
 ['朋友说“我在 3”，你能找到他吗？','车站在 0，向东为正，每格 1 千米。朋友在哪儿？',['西边 3 千米','东边 3 千米','就在车站'],1,'从 0 向右数三个间隔，就是东边 3 千米。','先找起点，再看正方向。'],
 ['沿着原点对折，谁和 −3 重合？','左右两边各数 3 格，右边的点是几？',['0','−3','3'],2,'−3 和 3 在原点两侧，到原点一样远。','对折时，原点不动，两边互换。'],
 ['两位同学，谁离学校更远？','学校在 0。每格 1 千米，数一数两边各有几格。',['小雨','一样远','小川'],1,'两人都要走 3 千米。位置不同，距离相同。','分别从两家走到学校，比较走过的格数。'],
 ['−5 ℃ 和 −2 ℃，哪里更暖？','沿数轴向右，温度越来越高。哪一个位置更靠右？',['冷冻室','室外','一样暖'],1,'−2 在 −5 的右边，所以室外更暖。','找到 −5，再向右看。']
]
function lake(up){
 const y=up?67:139,c=up?'#14685d':'#ae461e',id=up?'high':'low'
 return `<div class="lake"><svg viewBox="0 0 280 175" role="img" aria-label="水位比原来${up?'上涨':'下降'}3厘米">
 <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#88d5d9"/><stop offset="1" stop-color="#49abbc"/></linearGradient></defs>
 <rect width="280" height="175" fill="#e9f5f3"/>
 <circle cx="222" cy="32" r="17" fill="#ffcf75"/>
 <path d="M20 34q0-6 9-6a12 12 0 0 1 23 0q15-1 14 7H20M139 21q0-5 8-5a9 9 0 0 1 17 0q11 0 12 5Z" fill="white"/>
 <path fill="#bddecc" d="M0 95L77 31 123 66 160 43 212 76 280 39V175H0Z"/>
 <path fill="#82b8a0" d="M0 56Q35 40 99 76T197 80Q235 55 280 62V175H0Z"/>
 <path fill="#4c907e" d="M0 69L28 79Q72 99 126 93T226 87L280 66V175H0Z"/>
 <path d="M0 ${y}H280V175H0Z" fill="url(#${id})"/>
 <path d="M0 ${y}H280" stroke="#fff" stroke-width="3"/>
 <path d="M42 150h34m8 0h10m72 12h35m-81-5h17m97-8h37" stroke="#cbf3f1" stroke-linecap="round" stroke-width="2"/>
 <rect x="32" y="47" width="21" height="122" rx="3" fill="#fff9e8" stroke="#315d55" stroke-width="1.5"/>
 ${Array.from({length:10},(_,j)=>'<path d="M33 '+(55+j*12)+'h'+(j%3?8:14)+'" stroke="#45675c" stroke-width="2"/>').join('')}
 <path d="M0 103H280" stroke="#173e39" stroke-dasharray="5 4" stroke-width="1.6"/>
 <rect x="187" y="92" width="78" height="22" rx="11" fill="#fffffff0"/><text x="226" y="107" font-size="12" text-anchor="middle" fill="#214d43">原来水位</text>
 <path d="M93 103V${y}m-7 ${up?8:-8} 7 ${up?-8:8} 7 ${up?8:-8}" fill="none" stroke="white" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
 <path d="M93 103V${y}m-7 ${up?8:-8} 7 ${up?-8:8} 7 ${up?8:-8}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
 </svg><div style="color:${c}">${up?'↑ 上涨':'↓ 下降'} <strong>3</strong> 厘米</div></div>`
}
function line(i,solved){
 const cold=i===5,start=cold?-6:-4,end=cold?1:4,px=v=>36+(v-start)*448/(end-start)
 const marks=cold?[[-5,'冷冻室'],[-2,'室外']]:i===2?[[0,'车站'],[3,solved?'朋友':'？']]:[[-3,i===4?'小雨家':'A'],[0,i===4?'学校':'原点'],[3,i===4?'小川家':'B']]
 return `<svg class="numberScene" viewBox="0 0 520 154" role="img" aria-label="${questions[i][1]}">
 <path d="M17 95H504l-8-6m8 6-8 6" stroke="#46665f" stroke-width="2" fill="none"/>
 ${Array.from({length:end-start+1},(_,j)=>{const v=start+j;return '<path d="M'+px(v)+' 88v14" stroke="#46665f" stroke-width="2"/><text x="'+px(v)+'" y="127">'+(i===3&&v===3&&!solved?'?':v)+'</text>'}).join('')}
 ${marks.map(([x,t])=>{const color=x<0?'#bd512a':x===0?'#475f5b':'#166659';return `<g transform="translate(${px(x)} 0)"><path d="M0 58V91" stroke="${color}" stroke-dasharray="3 3"/><circle cy="95" r="7" fill="${color}" stroke="white" stroke-width="2"/><text y="45" style="fill:${color};font-weight:700">${t}</text></g>`}).join('')}
 ${i===3||i===4?'<path d="M92 78q84 -44 168 0q84 -44 168 0" fill="none" stroke="#398674" stroke-width="2"/>':''}
 </svg>`
}
const rules=[
 ['先约定正方向，再看改变了多少。',['上涨 3 厘米','+3'],['水位不变','0'],['下降 3 厘米','−3'],'0 既不是正数，也不是负数。正号可以省略，负号要写出来。'],
 ['整数和分数统称有理数。',['整数','−2，0'],['分数','1/2，1/4'],'0.5 ＝ 1/2，25% ＝ 1/4。先看数值，再分类。'],
 ['画数轴，需要定好三件事。',['从哪儿数','原点 0'],['往哪儿数','正方向 →'],['一格多长','单位长度'],'向右为正时，原点右边的数为正，左边的数为负。'],
 ['关于原点对称的两个点，表示互为相反数的两个数。',['左边 3 格','−3'],['原点','0'],['右边 3 格','3'],'0 的相反数还是 0。数 a 的相反数记作 −a。'],
 ['一个数的绝对值，是表示它的点到原点的距离。',['小雨家','|−3| = 3'],['学校','|0| = 0'],['小川家','|3| = 3'],'距离可以是 0，不能是负数。'],
 ['向右为正时，右边的数更大。',['冷冻室','−5 ℃'],['室外','−2 ℃'],'−5 ＜ −2。两个负数比较，离 0 越远的数越小。']
]
const parallels=[
 [['收入 8 元','+8'],['支出 8 元','−8']],
 [['正有理数','0.5'],['零','0'],['负有理数','−2']],
 [['尺子刻度 2','−3'],['新原点 5','0'],['尺子刻度 8','+3']],
 [['原来的数','−3'],['翻一次','3'],['再翻一次','−3']],
 [['负数 a','|a| = −a'],['零','|0| = 0'],['正数 a','|a| = a']],
 [['−1/2','−0.50'],['−3/4','−0.75']]
]
const captions=['收入记正。收到和花掉同样多的钱，怎样记？','同一组数，也可以按正、负和零来分。','把刻度 5 当原点，向右为正，每厘米一个单位。','把数轴沿原点翻两次，会回到哪里？','根据 a 的符号，选择对应的写法。','先化成小数。哪个更靠近 0？']
function tiles(rows){
 return '<div class="values">'+rows.map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join('')+'</div>'
}
function diagram(i,solved){
 if(!i)return '<div class="lakes">'+lake(true)+lake(false)+'</div>'
 if(i===1)return '<div class="tokens"><span>−2</span><span>0</span><span>0.5</span><span>25%</span></div>'
 return line(i,solved)
}
export function visual(body,i,s,l){
 const [question,ask,options,right,why,tip]=questions[i]
 const title=body.previousElementSibling
 const more=(label,text)=>'<details class="readMore"><summary>'+label+'</summary><div>'+text+'</div></details>'
 if(s===0){
  title.textContent=question
  body.innerHTML=diagram(i,false)+'<div class="vAsk">'+ask+'</div><div class="vOptions">'+options.map((name,j)=>'<button data-guess="'+j+'">'+name+'</button>').join('')+'</div><div class="vFeedback" role="status"></div><div class="goal"><span>学习目标</span>'+l.goal+'</div>'
  body.querySelectorAll('[data-guess]').forEach(b=>b.onclick=()=>{
   body.querySelectorAll('[data-guess]').forEach(x=>x.classList.remove('yes','retry'))
   const ok=+b.dataset.guess===right
   b.classList.add(ok?'yes':'retry')
   body.querySelector('.vFeedback').textContent=ok?'✓  '+why:'再想想　'+tip
   if(ok&&[2,3].includes(i))body.querySelector('svg').outerHTML=line(i,true)
  })
 }else if(s===3){
  const [rule,...rest]=rules[i],summary=rest.pop()
  title.textContent=rule
  body.innerHTML=diagram(i,true)+tiles(rest)+'<div class="keyPoint">'+summary+'</div>'+more('展开完整解释',l.teach)
 }else{
  title.textContent=captions[i]
  body.innerHTML=tiles(parallels[i])+more('看看推理过程',l.alt)+'<div class="pitfall"><strong>容易弄错的地方</strong>'+l.trap+'</div>'
 }
}
