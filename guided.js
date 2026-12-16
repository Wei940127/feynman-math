import {coefficients,formula} from './formula.js'
const stories={
 '平行投影':'早上和中午同一根旗杆的影子一样长吗？旗杆没有变，变的是什么？',
 '绝对值':'小明从家向东走 3 米，小红从家向西走 3 米。谁离家更远？',
 '一次函数':'打车起步收 5 元，之后每千米加 2 元。路程多 1 千米，车费怎样变？',
 '二次函数':'把球抛出去，先上升再下降。怎样在图像上找到最高点？',
 '勾股定理':'梯子斜靠在竖直墙上，知道梯脚到墙和梯顶离地的距离，怎样估计梯长？',
 '概率':'硬币连出了五次正面，下一次一定是反面吗？',
 '方程天平':'两边平衡的秤上各拿走一样重的物品，会发生什么？'
}
export function guide(root,lab,name,text,session,save,tabs){
 const guide=session.guide??={at:0,answers:[]}
 const bar=document.createElement('div');bar.className='journey'
 const box=document.createElement('div');box.className='trail'
 const tool=document.createElement('details');tool.className='mathTool'
 tool.innerHTML='<summary>公式实验台 · 代入与配方</summary><div></div>'
 const steps=[
  ['观察',stories[lab?.[0]]||lab?.[4]||'在当前页选一个「'+name+'」的例子，找出它要解决的问题。','你注意到了什么？',0],
  ['猜测',lab?.[2]||'改变例子中的一个条件，结果会怎样？','我的猜想是……',0],
  ['动手','在下方实验中只改变一个条件，记录 A、B 两组观察。也可以用纸笔或其他办法。','我改变了……看到了……',0],
  ['验证','对比预测和实际结果。如果有例外，尝试解释它。','支持或不支持？依据是什么？',0],
  ['理解',lab?.[3]||'回到原文核对定义，找出适用条件和结论。','这个规律有哪些限制？',1],
  ['讲解','在下方「讲给我听」里用自己的例子解释，再检查讲解。','',2],
  ['迁移',lab?'在下方做一道换题验证。试着再用另一种思路检查答案。':'换一个生活场景，检验刚才的结论还成立吗？','新场景和解法……',2]
 ]
 bar.innerHTML='<button>自由探索</button><button>引导学习</button>'
 root.prepend(bar,box)
 const initial=coefficients(text)||[lab?.[0]==='一次函数'?0:1,2,1]
 let loaded=false
 tool.ontoggle=()=>{
  if(tool.open&&!loaded){loaded=true;formula(tool.querySelector('div'),session.params||[...initial,1],v=>{session.params=v;save()})}
 }
 root.append(tool)
 function draw(){
  const {at,enabled}=guide
  Array.from(bar.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===Number(!!enabled))))
  box.hidden=!enabled
  if(!enabled)return
  const [title,task,hint,tab]=steps[at]
  box.innerHTML='<small></small><p></p><textarea rows="2"></textarea><div><button>上一步</button><button class="primary">下一步 →</button></div>'
  box.querySelector('small').textContent=(at+1)+' / 7　'+title
  box.querySelector('p').textContent=task
  const field=box.querySelector('textarea')
  field.hidden=!hint;field.placeholder=hint;field.value=guide.answers[at]||''
  field.oninput=()=>{guide.answers[at]=field.value;save()}
  const [back,next]=box.querySelectorAll('button')
  back.disabled=!at;back.onclick=()=>{guide.at--;save();draw()}
  if(at===6)next.textContent='结束引导'
  next.onclick=()=>{if(at===6){guide.at=0;guide.enabled=false}else guide.at++;save();draw()}
  tabs[tab][0].click()
 }
 bar.firstChild.onclick=()=>{guide.enabled=false;save();draw()}
 bar.lastChild.onclick=()=>{guide.enabled=true;save();draw()}
 draw()
}
