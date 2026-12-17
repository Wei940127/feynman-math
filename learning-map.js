import {proofOf,levels,space} from './space3.js'
const topics=['数与运算','式与方程','函数与坐标','图形与几何','统计与概率','跨学科','其他主题']
const palette=['#167264','#526eb0','#a65a2d','#8362a6','#2784a0','#8a7240']
function add(root,tag,text='',cls='',run){
 const e=document.createElement(tag)
 e.textContent=text;e.className=cls;root.append(e)
 if(run)e.onclick=run
 return e
}
const button=(root,text,fn,cls='')=>add(root,'button',text,cls,fn)
export function chapters(scope,filter){
 const books=new Map()
 for(const n of scope)for(const r of n.refs){
  if(filter&&filter!==r.b.id)continue
  if(!books.has(r.b))books.set(r.b,[])
  books.get(r.b).push({n,r})
 }
 const groups=[]
 for(const [b,rows] of books){
  const heads=(b.outline||[]).filter(x=>!x.depth).sort((a,b)=>a.p-b.p)
  const index=new Map()
  for(const row of rows.sort((x,y)=>x.r.p-y.r.p)){
   const {r}=row
   const heading=heads.filter(x=>x.p<=r.p).at(-1)
   const title=heading?.name||r.chapter||(heads.length?'前言与导读':topics[r.g]||'其他主题')
   const key=JSON.stringify([b.id,title])
   if(!index.has(key))index.set(key,{title,key,b,rows:[],p:heading?.p||r.p,color:palette[groups.length%palette.length]})
   index.get(key).rows.push(row)
   if(index.get(key).rows.length===1)groups.push(index.get(key))
  }
 }
 return groups
}
export function relations(n,edges,filter){
 return edges.filter(e=>e.from===n||e.to===n).map(e=>{
  const before=e.to===n,other=before?e.from:e.to
  const weak=['同页','章节','小节'].includes(e.t)
  let label=e.t==='先修'?(before?'先修':'后续'):e.t==='章节'?'同章':e.t==='包含'?(before?'所属主题':'子主题'):e.t
  let reason=weak?'教材位置相近，可以对照阅读，未确认先修关系。':e.t==='先修'?'学习「'+e.to.name+'」时可以先回顾「'+e.from.name+'」。':e.from.name+' 与 '+e.to.name+' 的关系为「'+label+'」。'
  if(e.from.name==='旋转'&&e.to.name==='中心对称')reason='绕固定点旋转 180°，原图与所得图形关于这个点中心对称。'
  if(e.t==='易混淆'&&[e.from.name,e.to.name].includes('中心对称')&&[e.from.name,e.to.name].includes('轴对称'))reason='轴对称是沿直线翻折，中心对称是绕一个点旋转半圈。试着比较两种变换的对应点。'
  return {other,weak,label,before,reason:e.why||reason,rank:weak?5:e.t==='先修'?0:e.t==='易混淆'?1:2}
 }).filter(e=>!filter||e.other.refs.some(r=>r.b.id===filter)).sort((a,b)=>a.rank-b.rank)
}
function pan(view,zoom){
 let drag,block=false,last=0
 view.onpointerdown=e=>{
  block=false
  if(e.target.closest('.lmLeaves')&&view!==e.target.closest('.lmLeaves'))return
  if(e.pointerType!=='mouse'||e.button!==0)return
  drag=[e.clientX,e.clientY,view.scrollLeft,view.scrollTop]
 }
 view.onpointermove=e=>{
  if(!drag||!(e.buttons&1))return
  const x=e.clientX-drag[0],y=e.clientY-drag[1]
  if(!block&&Math.hypot(x,y)<5)return
  block=true;view.setPointerCapture(e.pointerId)
  view.scrollLeft=drag[2]-x;view.scrollTop=drag[3]-y
 }
 view.onpointerup=view.onpointercancel=()=>{drag=null}
 view.addEventListener('click',e=>{if(block){e.stopPropagation();block=false}},true)
 view.onwheel=e=>{
  if(!zoom||!e.shiftKey||!e.deltaY)return
  e.preventDefault()
  if(Date.now()-last>240){last=Date.now();zoom(e.deltaY<0?1:-1)}
 }
}
function locate(view,target){
 if(!target)return
 const a=target.getBoundingClientRect(),b=view.getBoundingClientRect()
 view.scrollTop+=(a.top+a.height/2)-(b.top+b.height/2)
 if(a.right>b.right||a.left<b.left)view.scrollLeft+=a.left+a.width/2-b.left-b.width/2
}
export function learningMap(host,opt){
 const {scope,chosen,c,filter,view,pick,focus,reset,current}=opt
 const cache=new Map()
 function info(n){
  if(!cache.has(n))cache.set(n,proofOf(n,c.data,c.course(n)))
  return cache.get(n)
 }
 const groups=chapters(scope,filter)
 const bar=add(host,'div','','lmBar')
 const pane=add(host,'div','','lmPane')
 const foot=add(host,'div','','lmFoot')
 let active=chosen
 let group=groups.find(g=>g.b.id===current?.book&&g.rows.some(x=>x.n===chosen))||groups.find(g=>g.rows.some(x=>x.n===chosen))||groups[0]
 const src=(n)=>n.refs.find(r=>r.b===group.b)||n.refs[0]
 const home=(n,r=src(n))=>space(c,n,r,current?.key===n.k&&current.book===r.b.id?current.page:r.p)
 function actions(n,r){
  foot.replaceChildren()
  add(foot,'strong',n.name)
  button(foot,'知识主页 ↗',()=>home(n,r),'lmMain')
  button(foot,'看关系',()=>focus(n,r))
  button(foot,'回到课本',()=>c.open(r.b,current?.key===n.k&&r.b.id===current.book?current.page:r.p,r))
 }
 function progress(g){
  const verified=g.rows.filter(({n})=>info(n).level>=3&&!info(n).retry).length
  return verified+' / '+g.rows.length+' 已验证'
 }
 if(view==='mastery'){
  pan(pane)
  const filterLevel=add(bar,'select');filterLevel.ariaLabel='按证据等级筛选'
  ;['全部等级','需订正',...levels.map((v,i)=>'L'+i+' '+v)].forEach(t=>filterLevel.add(new Option(t)))
  add(bar,'small','每格一个知识点 · 点选查看证据')
  function paint(){
   pane.replaceChildren();foot.replaceChildren()
   let total=0
   for(const g of groups){
    const items=g.rows.filter(({n})=>!filterLevel.selectedIndex||(filterLevel.selectedIndex===1?info(n).retry:info(n).level===filterLevel.selectedIndex-2))
    if(!items.length)continue
    const band=add(pane,'section','','lmBand')
    const header=add(band,'div','','lmHead')
    add(header,'strong',g.title);add(header,'small',progress(g))
    if(!filter&&c.books.length>1)add(band,'small',g.b.title)
    const cells=add(band,'div','','lmCells')
    for(const {n,r} of items){
     total++
     const {level,retry}=info(n)
     const b=button(cells,'',()=>{
      pane.querySelectorAll('.lmSelected').forEach(t=>t.classList.remove('lmSelected'))
      b.classList.add('lmSelected');pick(n,r);actions(n,r)
      foot.firstChild.textContent=n.name+' · '+(retry?'需订正':levels[level])
     },'lmCell tone'+level+(retry?' retry':'')+(n===active?' lmSelected':''))
     add(b,'small',retry?'! 订正':'L'+level);add(b,'span',n.name);b.title=levels[level]+' · P'+r.p
     b.ondblclick=()=>home(n,r)
    }
   }
   if(!total)add(pane,'p','这个范围内暂无对应记录。','lmEmpty')
   const target=pane.querySelector('.lmSelected')
   if(target)target.click()
   locate(pane,target)
  }
  filterLevel.onchange=paint;paint()
  return
 }
 if(view==='graph'){
  pan(pane)
  const edges=relations(chosen,c.edges,filter)
  const summary=add(bar,'strong','直接联系')
  const clues=button(bar,'','', 'lmGhost')
  let show=!edges.some(e=>!e.weak)
  const draw=()=>{
   const items=edges.filter(e=>show||!e.weak)
   pane.replaceChildren();foot.replaceChildren()
   summary.textContent=items.length+' 条直接联系'
   clues.hidden=!edges.some(e=>e.weak);clues.textContent=show?'隐藏位置线索':'显示位置线索'
   const graph=add(pane,'div','','lmNetwork')
   const before=add(graph,'div','','lmSide prevSide'),mid=add(graph,'div','','lmMiddle'),after=add(graph,'div','','lmSide nextSide')
   const center=button(mid,'',()=>home(chosen),'lmCore')
   add(center,'small','当前知识');add(center,'strong',chosen.name);add(center,'small','知识主页 ↗')
   const explain=add(foot,'span',items[0]?.reason||'暂无已确认的直接关系。可以在知识主页查看教材出处。')
   button(foot,'回到教材树',()=>reset(chosen),'lmMain')
   for(const e of items){
    const left=e.before&&e.label!=='易混淆'
    const row=add(left?before:after,'div','','lmBranch'+(e.weak?' weak':'')+(e.label==='易混淆'?' compare':''))
    const link=button(row,e.label+(e.weak||e.label==='易混淆'?'':' →'),()=>{explain.textContent=e.reason},'lmEdge')
    link.title=e.reason;link.setAttribute('aria-label',e.label+' · '+e.other.name+' · 查看原因')
    const target=button(row,e.other.name,()=>focus(e.other,src(e.other)),'lmNeighbor')
    target.onfocus=target.onmouseenter=()=>{explain.textContent=e.reason}
   }
   locate(pane,center)
  }
  clues.onclick=()=>{show=!show;draw()};draw();return
 }
 let depth=view==='full'?0:2
 const depthNames=['全书','章节','知识点','学习证据']
 const trail=add(bar,'strong')
 const minus=button(bar,'−',()=>zoom(-1));minus.ariaLabel='缩小层级'
 const plus=button(bar,'＋',()=>zoom(1));plus.ariaLabel='放大层级'
 button(bar,'定位当前页',()=>reset(null))
 const center=button(bar,'居中',()=>centerTree())
 center.title='拖动画布平移，Shift + 滚轮切换层级'
 function centerTree(){
  const branch=pane.querySelector('.lmChapter.open')
  const selected=pane.querySelector('.lmSelected')
  if(!branch){locate(pane,pane.querySelector('.lmRoot'));return}
  if(host.clientWidth<=460){locate(pane,selected||branch);return}
  const leaves=branch.nextElementSibling
  const tree=pane.querySelector(".lmTree").getBoundingClientRect()
  const box=branch.getBoundingClientRect(),half=leaves.offsetHeight/2
  leaves.style.top=Math.max(tree.top+half-box.top,Math.min(box.height/2,tree.bottom-half-box.top))+"px"
  locate(pane,branch)
  if(selected)locate(selected.parentElement,selected)
 }
 function zoom(delta){depth=Math.max(0,Math.min(3,depth+delta));paint()}
 pan(pane,zoom)
 function paint(){
  pane.replaceChildren();foot.replaceChildren()
  trail.textContent=depthNames[depth];minus.disabled=!depth;plus.disabled=depth===3
  if(depth===0){
   for(const b of new Set(groups.map(g=>g.b))){
    const block=add(pane,'section','','lmBand')
    add(block,'strong',b.title)
    const grid=add(block,'div','','lmOverview')
    for(const g of groups.filter(g=>g.b===b)){
     const chip=button(grid,'',()=>{group=g;depth=2;paint()},'lmChapter')
     chip.style.setProperty('--branch',g.color)
     add(chip,'strong',g.title);add(chip,'small',progress(g))
    }
   }
   add(foot,'small','选择章节展开知识点，或按 ＋ 查看教材树。')
   return
  }
  const canvas=add(pane,'div','','lmTree depth'+depth)
  const trunk=button(canvas,'',()=>{depth=0;paint()},'lmRoot')
  add(trunk,'strong',filter||c.books.length===1?group.b.title.replace(/\.[^.]+$/,''):'我的教材')
  add(trunk,'small',groups.length+' 个分支 · 收起')
  const branches=add(canvas,'div','','lmGroups')
  for(const g of groups){
   const opened=depth>1&&g===group
   const row=add(branches,'div','','lmFork')
   row.style.setProperty('--branch',g.color)
   const b=button(row,'',()=>{
    if(opened)depth=1
    else{group=g;depth=2}
    paint()
   },'lmChapter'+(opened?' open':''))
   b.setAttribute('aria-expanded',opened)
   if(!filter&&c.books.length>1)add(b,'small',g.b.title,'lmBookName')
   add(b,'strong',g.title+(opened?'  −':'  ＋'));add(b,'small',progress(g))
   if(!opened)continue
   const leaves=add(row,'div','','lmLeaves')
   pan(leaves)
   const label=add(leaves,'div',g.title+' · '+g.rows.length+' 个知识点','lmCaption')
   label.title=g.b.title
   for(const {n,r} of g.rows){
    const v=info(n),here=current?.book===r.b.id&&current.key===n.k
    const leaf=button(leaves,'',()=>{
     active=n
     pane.querySelectorAll('.lmSelected').forEach(t=>t.classList.remove('lmSelected'))
     leaf.classList.add('lmSelected');pick(n,r);actions(n,r)
    },'lmLeaf'+(n===active?' lmSelected':''))
    leaf.ondblclick=()=>home(n,r)
    add(leaf,'strong',n.name)
    add(leaf,'small',(here?'正在读 · ':'')+'P'+(here?current.page:r.p)+(v.retry?' · 需订正':''))
    if(depth===3)add(leaf,'span','L'+v.level+' '+levels[v.level]+' · 实验 '+v.labs.length)
    if(n===active)actions(n,r)
   }
  }
  if(!foot.children.length)add(foot,'small','选择一个章节，再点知识点。双击可直接打开知识主页。')
  centerTree()
 }
 paint()
}
