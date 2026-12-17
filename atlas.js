import {space,mapRows,pads,results} from './space3.js'
import {bench} from './bench3.js'
import {pad} from './pad.js'
import {finder,arrange} from './finder.js?zy=3'
import {today} from './practice.js?zy=3'
import {listPads} from './pad.js'
export function padNotes(host){listPads(host,books,data,save)}
import {bookLab} from './booklab.js?zy=3'
import {directory,records} from './review.js?zy=3'
import {backupPanel} from './backup.js'
import {paths} from './pathways.js?zy=3'
import {library} from './library.js?next=1'
import {mountShot,isPdf} from './shot.js?next=1'
import {read,store,indexBook,temporary} from './shelf.js?next=1'
import {knownEdition} from './lu7.js'
import {links,termKey} from './extract.js?explore=1'
import {lessons} from './unit.js'
import {start,leave,lessonProgress} from './course.js?next=1'
import {study} from './study.js?next=1'
import {available,suggest} from './enrich.js'
const $=s=>document.querySelector(s),root=document.createElement('main')
root.id='atlas';root.hidden=true;document.body.append(root)
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(label,action,cls='')=>'<button class="'+cls+'" data-a="'+action+'">'+label+'</button>'
const fmt=(t,n=18)=>esc(t.length>n?t.slice(0,n)+'…':t)
let books=[],nodes=[],edges=[],api,cy,chosen,filter='',q='',view='graph',data={aliases:[],links:[],progress:{}},busy=false,stop=false,toast='',scope=[],selectedSrc=0
const courseIndex=n=>lessons.findIndex(l=>l.name===n.name)
const colors=['#b4c6c2','#ed9842','#6689c9','#16856b']
colors.push('#c74d35','#2e817c')
const phases=['已收录','学习中','已自查','迁移通过','待补强','验证题通过']
function evidence(n){
 return n.refs.map(r=>data.practice?.[r.k]).filter(Boolean).sort((a,b)=>b.time-a.time)[0]
}
function proof(ev){
 return ev?'<div class="proof">'+esc([ev.feedback||'已开始探索',ev.cause,ev.advice].filter(Boolean).join(' · '))+'<br><small>验证题 '+(ev.correct||0)+' / '+(ev.attempts||0)+' 次答对 · '+esc(new Date(ev.time).toLocaleDateString())+'</small>'+(ev.trials?.length?'<details><summary>最近验证记录</summary>'+ev.trials.slice(-5).reverse().map(t=>'<p>'+esc(t.task)+'<br>我的回答 '+esc(t.response)+(t.ok?' ✓':' · 待订正')+'</p>').join('')+'</details>':'')+'</div>':''
}
function status(n){
 const l=lessonProgress(courseIndex(n))
 const ev=evidence(n)
 if(ev?.result==='retry')return 4
 if(l===3)return 3
 if(ev?.result==='pass')return 5
 return Math.max(l,n.level||0,ev?1:0)
}
function build(){
 const aliases=new Map(data.aliases)
 function canonical(k){const visited=new Set();while(aliases.has(k)&&!visited.has(k)){visited.add(k);k=aliases.get(k)}return k}
 const index=new Map()
 for(const b of books)for(const raw of b.nodes){
  if(raw.hidden||clutter(raw))continue
  const k=canonical(raw.k)
  if(!index.has(k))index.set(k,{k,name:raw.name,refs:[],id:index.size,g:raw.g,level:0})
  const n=index.get(k)
  if(k===raw.k)n.name=raw.name
  n.refs.push({...raw,b})
  n.level=Math.max(n.level,data.progress[raw.k]?.level||0)
 }
 nodes=[...index.values()]
 const pairs=new Map()
 for(const [a,b,t] of [...links,...data.links,...books.flatMap(x=>{const keys=new Set(x.nodes.filter(t=>!t.hidden).map(t=>t.k));return x.edges.filter(([a,b])=>keys.has(a)&&keys.has(b))})]){
  const from=index.get(canonical(a)),to=index.get(canonical(b))
  if(!from||!to||from===to)continue
  const key=[from.id,to.id].sort().join(':')
  if(!pairs.has(key))pairs.set(key,{from,to,t})
 }
 edges=[...pairs.values()]
}
const related=n=>edges.filter(e=>e.from===n||e.to===n)
function save(){return store([['data','state',data]]).catch(()=>api.message('浏览器存储失败，请检查磁盘空间。'))}
function clear(){
 cy?.destroy();cy=null;leave()
 $('#reader').hidden=$('#home').hidden=true
 root.hidden=false
 $('#desk').classList.remove('active');$('#atlasLink').classList.add('active')
 $('dialog').close()
}
export function hideAtlas(){cy?.destroy();cy=null;root.hidden=true;$('#atlasLink').classList.remove('active');$('#desk').classList.add('active')}
async function init(){
 books=(await read('books')).sort((a,b)=>a.date-b.date)
 data=await read('data','state')||data
 build()
}
function context(){
 return {books,nodes,edges,data,save,lab:launchLab,notes:api.notes,parse:api.parse,
  course:n=>lessonProgress(courseIndex(n)),
  open:(...args)=>open(...args).catch(e=>api.message(reason(e))),
  paper:(b,p,n)=>{
   const memo=(data.reading??={})[b.id]??={page:p,clips:[]}
   return pad(memo,p,save,null,n.name,'topic:'+n.k)
  }}
}
function topicHome(b,t,p){
 build()
 const n=nodes.find(n=>n.refs.some(r=>r.b===b&&r.k===t.k))
 if(n)space(context(),n,n.refs.find(r=>r.b===b&&r.k===t.k),p)
 else api.message('请先在知识地图核对这个知识点。')
}
export async function setup(actions){
 api=actions
 finder(id=>{
  const b=books.find(b=>b.id===data.lastBook)||books.at(-1)
  if(!b){api.message('请先添加一本教材，再使用课本工具。');$('#addBook').focus();return}
  open(b,null,null,id).catch(e=>api.message(reason(e)))
 },(host,q,close)=>{if(root.hidden)build();results(host,q,context(),close)})
 $('#benchLink').onclick=()=>bench()
 $('#padsLink').onclick=()=>{if(root.hidden)build();pads(context())}
 $('#globalLab').onclick=()=>$('#reader').hidden?launchLab():$('#pageLab').click()
 $('#atlasLink').onclick=()=>{if(!busy)show()}
 $('#file').multiple=true
 root.addEventListener('click',e=>handle(e).catch(err=>api.message(reason(err))))
 try{await init();if(!busy&&!$('#home').hidden)renderDesk()}
 catch{api.message('浏览器无法使用本地书架。请允许网站使用本地存储。')}
}
function launchLab(start){
 const visit=(b,n,p)=>open(b,p,n).catch(e=>api.message(reason(e)))
 bookLab({books,data,save,visit,visible:b=>b.nodes.filter(n=>!n.hidden&&!clutter(n)),refresh:()=>{if(!$('#home').hidden)renderDesk()}},start)
}
export function renderDesk(){
 if(!api)return
 $('#backup').onclick=()=>backupPanel(books,data,api.notes)
 try{const last=Number(localStorage.getItem('zhiye:lastBackup'));$('#backup').textContent=books.length&&Date.now()-last>14*86400000?'建议备份':'备份与恢复'}catch{}
 today($('#today'),books,data,(b,p,n)=>open(b,p,n).catch(e=>api.message(reason(e))),launchLab,save,topicHome)
 records(books,data,api.notes,save,(b,n)=>open(b,n.p,n).catch(e=>api.message(reason(e))),topicHome)
 paths(books,data,save,(b,n)=>open(b,n.p,n).catch(e=>api.message(reason(e))),()=>launchLab())
 arrange()
 document.body.classList.toggle('firstDesk',!books.length)
 library(books,data,api.parse,async b=>{
  try{await open(b)}catch(e){api.message(reason(e))}
 },temporary)
}
function reason(e){
 const message=e?.message||''
 if(e?.name==='PasswordException')return '此 PDF 需要密码，请选择已解锁的副本。'
 if(e?.name==='InvalidPDFException')return '未能读取 PDF 结构，请检查原文件能否完整打开。'
 if(/NotReadable|NotFound/.test(e?.name))return '无法读取文件，请先把原件保存到本机，再重新选择。'
 if(message==='格式')return '支持 PDF、TXT 和 Markdown。'
 if(message==='空教材')return '文件为空，请重新选择。'
 if(/module|worker|fetch|import/i.test(message))return 'PDF 组件加载失败，请检查网络后刷新页面。'
 if(/buffer|memory|allocation/i.test(message))return '浏览器可用内存不足，请关闭其他页面再试。'
 return '未能完成此操作（'+e?.name+' · '+message.slice(0,140)+'）'
}
export async function upload(files,ocr=false){
 if(busy||!files.length)return
 busy=true;stop=false;clear()
 filter='';const before=nodes.length,notes=[]
 for(const file of files){
  if(stop)break
  let b
  try{
   root.innerHTML='<section class="loading"><div class="kicker">本地书架 · '+(notes.length+1)+' / '+files.length+'</div><h2>'+esc(file.name)+'</h2><p id="scan">正在打开文件…</p><progress max="1" value="0"></progress>'+btn('停止导入','cancel')+'</section>'
   b=await knownEdition(file) || await api.parse(file)
   const exists=books.some(x=>x.id===b.id)
   const result=await indexBook(b,file,(n,msg)=>{if($('#scan')){$('#scan').textContent=msg+' · '+n+' / '+b.count+' 页';$('progress').value=n/b.count}},()=>stop,ocr)
 filter=files.length>1?'':result.id
   notes.push(result.edition?'已匹配鲁教版七上（2025 秋）· 210 页 · 6 章 · '+result.nodes.filter(x=>!clutter(x)&&!x.hidden).length+' 个索引节点':exists&&!ocr?'此书已在书架，已定位原记录':result.count+' 页 · 提取 '+result.nodes.filter(x=>!clutter(x)&&!x.hidden).length+' 个候选知识点')
  }catch(e){notes.push(stop?'已停止导入':esc(file.name)+' 导入失败：'+esc(reason(e)));console.warn(e)}
  finally{try{await b?.pdf?.destroy()}catch{}}
 }
 busy=false
 try{await init()}catch(e){notes.push('书架读取失败：'+esc(reason(e)))}
 toast=notes.join('　')+'　·　地图净增 '+(nodes.length-before)+' 个节点'
 q='';mode='all';chosen=null;wide=false;view='graph';show()
 if(filter&&!ocr&&!stop&&files.length===1&&books.some(b=>b.id===filter))await open(books.find(b=>b.id===filter)).catch(e=>api.message(reason(e)))
}
function show(){
 clear();build()
 if(!books.some(b=>b.id===filter))filter=''
 const b=books.find(x=>x.id===filter)
 root.innerHTML=`<div class="atbar"><div><div class="kicker">知页　/　个人学习空间</div><h1>我的知识地图</h1></div><div>${btn('分层地图','directory')}${btn('有理数课程','unit')}${btn('＋ 添加教材','add','primary')}</div></div>
 <div class="stats">${[['教材',books.length],['知识点',nodes.length],['知识联系',edges.length],['跨书节点',nodes.filter(n=>new Set(n.refs.map(r=>r.b.id)).size>1).length],['迁移通过',nodes.filter(n=>status(n)===3).length]].map(([label,v])=>'<span><b>'+v+'</b> '+label+'</span>').join('')}</div>
 ${temporary?'<p class="notice">当前为临时阅读模式。浏览器限制了本地存储或空间不足，本次新增教材和地图修改在刷新后会丢失。</p>':''}
 ${toast?'<p class="notice">'+toast+'</p>':''}
 <div class="atlasgrid${wide?" wide":""}"><aside><h3>我的书架</h3>${btn('全部教材','all',filter?'':'chosen')}
 ${books.map((t,j)=>btn('<span>'+fmt(t.title,25)+'</span><small>'+t.count+' 页 · '+t.nodes.filter(x=>!x.hidden&&!clutter(x)).length+' 个知识点</small>','shelf:'+j,t===b?'chosen':'')).join('')}
 ${b?btn('打开双栏课本 ↗','read')+btn('补充知识点','manual')+(!b.outline&&!b.edition?btn('更新章节索引','reindex'):'')+btn('设备端 AI 补提','ai')+(b.nodes.some(n=>n.hidden)?btn('恢复隐藏的候选','restore'):'')+btn('移出书架','remove'):''}
 <hr><small>教材和学习档案只保存在当前浏览器。清理网站数据会丢失记录。</small>${btn('导出地图与档案','export')}${data.aliases.length?btn('撤销最近合并','undo'):''}
 </aside>
 <section class="space"><div class="vTabs">${[["books","教材"],["route","学习路线"],["graph","知识关系"],["mastery","掌握情况"],["cross","跨教材"]].map(([v,label])=>btn(label,v,view===v?"chosen":"")).join("")}</div><div class="controls"><input id="find" type="search" aria-label="搜索知识点" placeholder="搜索知识点…" value="${esc(q)}">${btn('聚焦','graph',view==='graph'?'chosen':'')}${btn('全景','full',view==='full'?'chosen':'')}${btn('列表','list',view==='list'?'chosen':'')}</div>
 <div class="controls"><select id="scope" aria-label="筛选节点"><option value="all">全部知识点</option><option value="weak">待补强</option><option value="passed">验证题通过</option><option value="shared">跨书节点</option><option value="pending">同名待核对</option><option value="active">继续学习</option><option value="new">尚未学习</option></select>${btn(wide?'收起地图 ↙':'展开地图 ↗','wide')}</div>
 ${b&&(b.empty.length||b.errors.length)?'<div class="notice">有 '+b.empty.length+' 页文字稀少，'+b.errors.length+' 页读取异常。'+btn('本机中文 OCR','ocr')+'</div>':''}
 <div id="chart" class="map-${view}"></div><div id="legend"></div>
 <small>实线表示先修、应用或主题联系。虚线仅表示同页、同章等线索。</small></section>
 <aside id="inspector"></aside></div>
 <details><summary>怎样阅读这张图？</summary>${btn(includeTasks?'隐藏练习指令':'显示疑似练习指令','tasks')}<br>聚焦图只展示直接联系，搜索时仍可看到匹配节点的邻居。全景图按主题排列，点击节点可高亮直接联系。术语、标题和定义由本机规则初筛，可能漏识或误识。内置数学与科学术语按规范名共享，其他同名标题留待核对。跨书比较请点“全部教材”。初始学习状态与出现次数无关，迁移通过仅指配套课程的迁移题。普通节点由学生自查。全文存储于本浏览器，不跨设备同步。</details>`
 toast=''
 $('#find').oninput=e=>{q=e.target.value;chosen=null;draw()}
 $('#scope').value=mode;$('#scope').onchange=e=>{mode=e.target.value;chosen=null;draw()}
 draw()
 window.scrollTo(0,0)
}
let mode='all'
function draw(){
 cy?.destroy();cy=null
 const area=$('#chart');area.replaceChildren()
 const counts=new Map()
 for(const n of nodes)counts.set(n.name,(counts.get(n.name)||0)+1)
 scope=nodes.filter(n=>(!filter||n.refs.some(r=>r.b.id===filter))&&n.name.toLowerCase().includes(q.trim().toLowerCase())&&
 (mode==='all'||mode==='weak'&&status(n)===4||mode==='passed'&&status(n)===5||mode==='shared'&&new Set(n.refs.map(r=>r.b.id)).size>1||mode==='pending'&&counts.get(n.name)>1||mode==='active'&&status(n)===1||mode==='new'&&!status(n)))
 chosen=scope.find(n=>n.k===chosen?.k)||scope.find(n=>n.level===1)||scope.find(n=>n.refs.length>1)||scope.find(n=>related(n).length>1)||scope[0]
 selectedSrc=Math.max(0,chosen?.refs.findIndex(r=>r.b.id===filter)??0)
 $('#legend').innerHTML='<b>'+scope.length+(q?' 个匹配':' 个节点')+'</b>'+phases.map((v,j)=>'<span><i style="background:'+colors[j]+'"></i>'+v+'</span>').join('')
 inspect()
 if(!scope.length){
  area.innerHTML='<div class="empty"><h2>'+(books.length?'没有匹配的节点':'把第一本书放进来')+'</h2><p>'+(books.length?'试试清空搜索、补充知识点或选择其他教材。':'全书解析后，你可以从任一知识点开始学习。')+'</p>'+btn('添加教材','add','primary')+'</div>';return
 }
 if(['books','route','mastery','cross'].includes(view)){
  $('#legend').textContent=scope.length+' 个候选知识点 · 点击条目进入知识主页'
  mapRows(area,view,scope,context(),filter);return
 }
 if(view==='list'){
  area.innerHTML='<div class="nodeList">'+scope.map(n=>btn('<span>'+esc(n.name)+'</span><small>'+phases[status(n)]+' · '+n.refs.length+' 条来源</small>','node:'+n.id,chosen===n?'chosen':'')).join('')+'</div>'
  return
 }
 if(view==='graph')focusMap(area)
 else overview(area)
}
const instruction=/^(?:判断正误|连一连|填一填|列代数式[：:]|化简下列各?[式题]|把下列各?式因式分解|利用简便方法计算|利用因式分解计算|计算下列|解下列|求下列|观察下图|选择题|填空题|解答题|练习题|做一做|想一想)|[:：]$/
let includeTasks=false
const clutter=r=>!includeTasks&&!r.manual&&instruction.test(r.name.trim())
let wide=false,orbitPage=0,focusKey='',showClues=true
function focusMap(area){
 const n=chosen
 if(focusKey!==n.k){focusKey=n.k;orbitPage=0}
 const rank={'小节':4,'先修':0,'应用':1,'我的联系':2,'包含':3,'章节':4,'同页':5}
 const all=related(n).map(e=>{
  const incoming=e.to===n,x=incoming?e.from:e.to
  const label=e.t==='先修'?(incoming?'先修':'后续'):e.t==='包含'?(incoming?'所属主题':'子主题'):e.t==='章节'?'同章':e.t
  return {x,label,weak:['同页','章节'].includes(e.t),rank:rank[e.t]??6,incoming}
 }).filter(({x})=>!filter||x.refs.some(r=>r.b.id===filter)).sort((a,b)=>a.rank-b.rank||Number(b.incoming)-Number(a.incoming))
 const items=all.filter(a=>showClues||!a.weak)
 const pages=Math.max(1,Math.ceil(items.length/8))
 orbitPage=Math.min(pages-1,orbitPage)
 const parts=items.slice(orbitPage*8,orbitPage*8+8)
 const directions={1:[2],2:[6,2],3:[6,1,3],4:[7,5,1,3],5:[7,5,1,3,4],6:[7,6,5,1,2,3],7:[7,6,5,1,2,3,4],8:[7,6,5,1,2,3,4,0]}
 const slots=[...(directions[parts.length]||[])]
 if(parts.some(a=>a.label==='后续')){
  const at=parts.findIndex(a=>a.label==='后续'),right=slots.findIndex((pos,j)=>j>=at&&[1,2,3].includes(pos))
  if(right>=0&&![1,2,3].includes(slots[at]))[slots[at],slots[right]]=[slots[right],slots[at]]
 }
 const coords=[[50,11],[79,19],[82,50],[79,81],[50,89],[21,81],[18,50],[21,19]]
 const lines=[],cards=[]
 parts.forEach(({x,label,weak,incoming},j)=>{
  const [cx,cy]=coords[slots[j]]
  const color=weak?'#667e76':label==='先修'?'#aa6a39':label==='后续'?'#247666':label==='应用'?'#4967a4':'#52857e'
  const path='M50 50 C'+(50+(cx-50)*.45)+' 50 '+(50+(cx-50)*.46)+' '+cy+' '+cx+' '+cy
  lines.push('<path d="'+path+'" fill="none" vector-effect="non-scaling-stroke" stroke="'+color+'" stroke-width="'+(weak?1.35:1.8)+'" '+(weak?'stroke-dasharray="4 5"':'')+'/>')
  cards.push('<button class="leaf" data-a="node:'+x.id+'" style="--x:'+cx+'%;--y:'+cy+'%;--accent:'+color+'" title="'+esc(x.name)+'"><small>'+esc(label)+'<i style="background:'+colors[status(x)]+'"></i></small><strong>'+esc(x.name)+'</strong></button>')
 })
 area.innerHTML='<div class="focusTools"><span>'+items.length+' 条直接联系</span>'+(all.some(a=>a.weak)?btn(showClues?'隐藏同页与同章':'显示同页与同章','clues'):'')+'</div>'+
 '<div class="orbit"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+lines.join('')+'</svg>'+
 '<button class="seed" data-a="learn" title="'+esc(n.name)+'"><small>当前知识点</small><strong>'+esc(n.name)+'</strong><span>开始学习 →</span></button>'+cards.join('')+'</div>'+
 '<div class="orbitFoot">'+(pages>1?(orbitPage?btn('‹ 上一组','previous'):'')+(orbitPage+1)+' / '+pages+(orbitPage+1<pages?btn('下一组 ›','more'):''):items.length?'点击周围的卡片，沿着联系继续探索':all.length?'开启同页与同章，查看更多线索':btn('暂未发现直接联系 · 手动关联','connect'))+'</div>'
}
function overview(area){
 const allowed=new Set(scope)
 const groups=new Map()
 for(const n of scope){
  const key=n.refs.find(r=>r.kind.startsWith('鲁教版'))?.kind||['数与运算','式与方程','函数与坐标','图形与几何','统计与概率','科学应用','其他主题'][n.g]||'其他主题'
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(n)
 }
 const container=document.createElement('div')
 container.id='network';area.append(container)
 const pair=groups.size>=4&&area.clientWidth>500
 const cols=Math.max(2,Math.min(9,Math.ceil(Math.sqrt(scope.length*(pair ? .30 : .68)))))
 const elements=[]
 const heights=[0,0]
 for(const [label,children] of [...groups].sort((a,b)=>b[1].length-a[1].length)){
  const side=pair&&heights[0]>heights[1]?1:0
  const y=heights[side],x0=side*(cols*182+58)
  const parent='group'+side+'-'+y
  elements.push({data:{id:parent,color:'#dce7de',label:label.replace('鲁教版 · ','')},grabbable:false,selectable:false,classes:'cluster'})
  children.forEach((n,j)=>{
   const chars=Array.from(n.name)
   const text=chars.slice(0,20).map((v,k)=>(k&&k%7===0?'\n':'')+v).join('')+(chars.length>20?'…':'')
   elements.push({data:{id:'n'+n.id,label:text,color:colors[status(n)],parent},position:{x:x0+j%cols*182,y:y+Math.floor(j/cols)*103},classes:n===chosen?'focus':''})
  })
  heights[side]+=Math.ceil(children.length/cols)*103+84
 }
 for(const e of edges)if(allowed.has(e.from)&&allowed.has(e.to))elements.push({data:{source:'n'+e.from.id,target:'n'+e.to.id},classes:['先修','应用'].includes(e.t)?'direct':''})
 cy=window.cytoscape({container,layout:{name:'preset',fit:true,padding:24},minZoom:.035,maxZoom:3,elements,
 style:[
 {selector:'node',style:{label:'data(label)','font-size':16,'font-family':'Microsoft YaHei, sans-serif','text-valign':'center','text-wrap':'wrap','text-max-width':135,shape:'round-rectangle',width:152,height:76,'background-color':'#ffffff',color:'#143b35','border-width':3,'border-color':'data(color)'}},
 {selector:'.cluster',style:{'text-wrap':'none','background-color':'#eaf1eb','background-opacity':.7,'border-width':0,'text-valign':'top','font-size':20,'font-weight':'bold','text-margin-y':-8,padding:16}},
 {selector:'node.focus',style:{'border-width':3,'border-color':'#15594d','background-color':'#15594d',color:'white','font-weight':'bold'}},
 {selector:'edge',style:{opacity:0,width:1.6,'line-color':'#6d928b','line-style':'dashed','curve-style':'unbundled-bezier','control-point-distances':[45],'control-point-weights':[.5]}},
 {selector:'edge.direct',style:{width:2.6,'line-style':'solid','target-arrow-shape':'triangle','target-arrow-color':'#227664','line-color':'#227664'}},
 {selector:'edge.lit',style:{opacity:.82}}]})
 cy.getElementById('n'+chosen.id).connectedEdges().addClass('lit')
 cy.on('tap','node:childless',e=>select(nodes[+e.target.id().slice(1)]))
 area.insertAdjacentHTML('beforeend','<div class="zooms">'+btn('聚焦此点','graph')+btn('−','minus')+btn('＋','plus')+btn('居中','fit')+'</div>')
}
function select(n){
 chosen=n;selectedSrc=Math.max(0,n.refs.findIndex(r=>r.b.id===filter))
 if(cy){cy.nodes().removeClass('focus');cy.edges().removeClass('lit');cy.getElementById('n'+n.id).addClass('focus').connectedEdges().addClass('lit')}
 inspect()
 if(!wide&&innerWidth<920)$('#inspector').scrollIntoView({block:'start'})
}
function inspect(){
 const panel=$('#inspector'),n=chosen
 if(!n){panel.innerHTML='<h3>学习建议</h3><p>添加教材或选择一个知识点，查看原文与学习路线。</p>';return}
 const r=n.refs[selectedSrc],other=nodes.filter(x=>x.name===n.name&&x!==n)
 const near=related(n).sort((a,b)=>Number(b.t==='先修')-Number(a.t==='先修'))
 const prereq=near.find(e=>e.t==='先修'&&e.to===n&&[0,1,4].includes(status(e.from)))
 panel.innerHTML=`<small>${phases[status(n)]}　/　${esc([r.chapter,r.section,r.evidence||r.kind].filter(Boolean).join(' / '))}</small><h2>${esc(n.name)}</h2>${btn("知识主页 →","topicHome","primary")}
 ${prereq?btn('建议先看 · '+esc(prereq.from.name),'node:'+prereq.from.id):''}
 ${btn(courseIndex(n)>=0?'进入配套课 →':'开始八步学习 →','learn','primary')}
 ${proof(evidence(n))}
 <h4>教材出处 · ${n.refs.length}</h4>${n.refs.map((a,k)=>btn(fmt(a.b.title)+' · 第 '+a.p+' 页','ref:'+k,k===selectedSrc?'chosen':'')).join('')}
 ${isPdf(r)?'<div id="sideShot"></div>':`<p class="quote">${esc(r.quote||'此页没有可用文字，请打开原文。')}</p>`}
 ${btn('翻到原文 ↗','open')}
 <details><summary>出现位置 · ${r.pages.length} 页</summary>${r.pages.map(p=>btn(p,'p:'+p)).join('')}</details>
 <h4>相关知识 · ${near.length}</h4>${near.map(e=>{const x=e.to===n?e.from:e.to;return btn('<small>'+(e.t==='先修'&&e.from===n?'后续':e.t)+'</small> '+esc(x.name),'node:'+x.id)}).join('')}
 ${other.length?'<h4>同名待核对</h4>'+other.map(x=>btn('对照 · '+fmt(x.refs[0].b.title),'compare:'+x.id)).join(''):''}
 ${btn('添加联系或合并','connect')}${n.refs.length>1?btn('单独保留此来源','split'):''}
 ${btn('修正此来源的名称','rename')}${btn('隐藏此候选','hide')}`
 if(isPdf(r))mountShot($('#sideShot'),r,api.parse)
}
async function open(b,p,pending,tool){
 const f=await read('sources',b.id)
 if(!f)return api.message('请重新添加原教材。')
 const raw=await api.parse(f,b.id)
 raw.match=lessons.map(l=>b.nodes.find(n=>n.name===l.name)?.p)
 filter=b.id
 data.lastBook=b.id;const memo=(data.reading??={})[b.id]??={clips:[],page:1}
 memo.opened=Date.now()
 raw.desk={memo,save,tool,home:(n,p)=>topicHome(b,n,p),launch:(page,node,cut)=>launchLab({book:b,page,node,cut}),outline:b.outline||b.nodes.filter(x=>x.kind?.startsWith('鲁教版')).map(x=>({...x,depth:x.kind.split(' · ')[1]===x.name?0:1})),
  record:k=>data.practice?.[k],
  log:(k,fields)=>{const map=data.practice??={};map[k]={...map[k],...fields,time:Date.now(),book:b.id};return save()},
  related:k=>links.filter(([a,z,t])=>z===k&&t==='先修').map(([a])=>a),
  list:()=>b.nodes.filter(x=>!x.hidden&&!clutter(x)),add:async(name,page)=>{
  const k=termKey(name,b.id)
  let node=b.nodes.find(x=>x.k===k||x.name===name)
  if(!node){node={k,name,g:6,manual:true,p:page,pages:[page],kind:'课本摘录',quote:''};b.nodes.push(node)}
  node.hidden=false;node.manual=true
  if(!node.pages.includes(page))node.pages.push(page)
  await store([['books',b.id,b]])
  return node
 },learn:node=>{
  build();chosen=nodes.find(n=>n.refs.some(r=>r.b===b&&r.k===node.k))
  if(!chosen)return
  selectedSrc=chosen.refs.findIndex(r=>r.b===b&&r.k===node.k)
  clear();learn(chosen,chosen.refs[selectedSrc]).catch(e=>api.message(reason(e)))
 }}
 if(pending)raw.desk.pending={n:pending}
 hideAtlas();api.open(raw,p||memo.page)
}
async function learn(n,r){
  wide=false
  if(courseIndex(n)>=0){hideAtlas();start(null,courseIndex(n));return}
  const progress=data.progress[r.k]??={level:1,notes:[],step:0}
  await save();cy?.destroy();cy=null
  study(root,n,r,related(n),progress,save,show,()=>open(r.b,r.p),api.parse)
 }
async function handle(e){
 const button=e.target.closest('[data-a]');if(!button)return
 const [act,id]=button.dataset.a.split(':'),idx=+id
 if(act==='directory')return directory(nodes,phases,status,target=>{filter='';mode='all';q='';chosen=target;view='graph';show()})
 if(act==='cancel'){stop=true;return}
 const b=books.find(t=>t.id===filter),n=chosen,r=n?.refs[selectedSrc]
 if(act==='tasks'){includeTasks=!includeTasks;show()}
 if(act==='add')$('#file').click()
 if(act==='unit'){hideAtlas();start()}
 if(act==='all'||act==='shelf'){filter=act==='all'?'':books[idx].id;mode='all';q='';chosen=null;show()}
 if(act==='wide'){
  wide=!wide
  $('.atlasgrid').classList.toggle('wide',wide)
  button.textContent=wide?'收起地图 ↙':'展开地图 ↗'
  draw()
  $('.space').scrollIntoView({block:'start'})
 }
 if(act==='topicHome'&&n){space(context(),n,r);return}
 if(['books','route','mastery','cross'].includes(act)){if(act==='cross'){filter='';mode='all'}view=act;show();return}
 if(act==='graph'||act==='list'||act==='full'){view=act;const y=window.scrollY;show();window.scrollTo(0,y)}
 if(act==='node'){
  const target=nodes[idx]
  if(!scope.includes(target)){if(filter&&!target.refs.some(r=>r.b.id===filter))filter='';q='';mode='all';chosen=target;show()}
  else if(cy&&!cy.getElementById('n'+idx).length){chosen=target;draw()}
  else if(view==='graph'){chosen=target;draw();$('#inspector').scrollTop=0}
  else {select(target);if(view==='list')draw()}
 }
 if(act==='ref'){selectedSrc=idx;inspect()}
 if(['clues','previous','more'].includes(act)){
  if(act==='clues'){showClues=!showClues;orbitPage=0}
  else orbitPage+=act==='more'?1:-1
  orbitPage=Math.max(0,orbitPage);focusMap($('#chart'))
 }
 if(act==='fit')cy.fit(undefined,28)
 if(act==='plus'||act==='minus')cy.zoom({level:cy.zoom()*(act==='plus'?1.3:.77),renderedPosition:{x:cy.width()/2,y:cy.height()/2}})
 if(act==='read'||act==='open'||act==='p')return open(act==='read'?b:r.b,act==='read'?undefined:idx||r.p)
 if(act==='reindex')return upload([await read('sources',b.id)])
 if(act==='ai'){
  if(!await available())return api.message('当前浏览器没有可用的中文设备端模型。已保留本地规则提取结果。')
  if(!confirm('逐页查找遗漏的概念，可能需下载设备模型并耗时较长。教材仅在本机处理，结果需逐条确认。继续吗？'))return
  busy=true;stop=false;clear()
  root.innerHTML='<section class="loading"><h2>设备端 AI 补充提取</h2><p id="scan">正在启动模型…</p>'+btn('停止','cancel')+'</section>'
  try{
   const raw=await api.parse(await read('sources',b.id))
   const additions=await suggest(raw,b,p=>{if($('#scan'))$('#scan').textContent='第 '+p+' / '+b.count+' 页'},()=>stop)
   if(!additions.length||stop){toast=stop?'已停止。':'本次没有可供核对的新候选。';return show()}
   root.innerHTML='<section id="work"><h2>逐条核对新增知识点</h2>'+additions.map((v,j)=>'<label class="candidate"><input type="checkbox" value="'+j+'"> '+esc(v.name)+' · 第 '+v.p+' 页<p>'+esc(v.quote)+'</p></label>').join('')+'<button id="approve" class="primary">收录选中项</button><button id="skip">放弃</button></section>'
   $('#skip').onclick=show
   $('#approve').onclick=async()=>{
    for(const select of root.querySelectorAll('input:checked')){
     const a=additions[select.value],near=b.nodes.find(x=>x.pages.includes(a.p))
     if(near)b.edges.push([near.k,a.k,'同页'])
     b.nodes.push(a)
    }
    await store([['books',b.id,b]]);show()
   }
  }catch{toast='本机模型未能完成提取，已有记录未更改。';show()}
  finally{busy=false}
 }
 if(act==='ocr'&&confirm('在此设备上逐页识别文字稀少的页面，可能耗时较长。继续吗？'))upload([await read('sources',b.id)],true)
 if(act==='learn')return learn(n,r)
 if(act==='manual'){
  const title=prompt('补充一个知识点名称')?.trim()
  if(!title)return
  const p=Number(prompt('原文在文件的第几页？','1'))
  if(!Number.isInteger(p)||p<1||p>b.count)return api.message('页码超出范围。')
  const k=termKey(title,b.id)
  if(b.nodes.some(x=>x.k===k))return
  b.nodes.push({k,name:title,g:6,manual:true,p,pages:[p],kind:'手动补充',quote:''})
  await store([['books',b.id,b]]);q='';mode='all';chosen={k};show()
 }
 if(act==='rename'||act==='hide'||act==='restore'){
  const t=act==='restore'?b:r.b
  if(act==='restore')t.nodes.forEach(x=>x.hidden=false)
  else{
   const raw=t.nodes.find(x=>x.k===r.k)
   if(act==='hide')raw.hidden=true
   else{
    const name=prompt('按原文修正名称。与规范术语同名时会共享节点。',raw.name)?.trim()
    if(!name||name===raw.name)return
    const k=termKey(name,t.id)
    if(t.nodes.some(x=>x.k===k))return api.message('本书已有该知识点，请用“添加联系或合并”。')
    t.edges=t.edges.map(([a,b,type])=>[a===r.k?k:a,b===r.k?k:b,type])
    if(!data.progress[k]&&data.progress[r.k])data.progress[k]=structuredClone(data.progress[r.k])
    Object.assign(raw,{k,name,manual:true,kind:'手动修正'})
    chosen={k};q='';mode='all'
   }
  }
  await store([['books',t.id,t],['data','state',data]]);show()
 }
 if(act==='remove'&&confirm('移除本机书架中的《'+b.title+'》和本机缓存的文件？原始文件与学习笔记保留。')){
  await store([['books',b.id],['sources',b.id]]);filter='';await init();show()
 }
 if(act==='connect'){
  $('#inspector').innerHTML='<h3>关联 '+esc(n.name)+'</h3><p>选择另一个节点</p><select id="to">'+nodes.filter(x=>x!==n).map(x=>'<option value="'+x.id+'">'+esc(x.name)+' · '+fmt(x.refs[0].b.title)+'</option>').join('')+'</select>'+btn('建立我的联系','link')+btn('对照并合并','compare')+btn('返回','ref:'+selectedSrc)
 }
 if(act==='compare'||act==='link'){
  const x=nodes[id===undefined?Number($('#to').value):idx]
  if(!x||x===n)return
  if(act==='link')data.links.push([n.k,x.k,'我的联系'])
  else{
   if(!confirm('确认两者含义一致？合并后保留各自出处与记录。\n'+n.name+'：'+r.quote+'\n'+x.name+'：'+x.refs[0].quote))return
   data.aliases.push([x.k,n.k])
  }
  await save();show()
 }
 if(act==='split'&&confirm('把这条来源作为独立含义保留？')){
  const raw=r.b.nodes.find(v=>v.k===r.k)
  const newKey=r.b.id+'::split:'+raw.name
  data.aliases=data.aliases.filter(([x])=>x!==r.k)
  r.b.edges=r.b.edges.map(([a,b,t])=>[a===r.k?newKey:a,b===r.k?newKey:b,t])
  raw.k=newKey;raw.manual=true
  await store([['books',r.b.id,r.b],['data','state',data]]);chosen={k:newKey};show()
 }
 if(act==='undo'){data.aliases.pop();await save();show()}
 if(act==='export'){
  const a=document.createElement('a')
  a.download='知页-个人知识地图.json'
  const report={books:books.map(b=>({id:b.id,title:b.title})),nodes:nodes.map(n=>({name:n.name,key:n.k,status:phases[status(n)],sources:n.refs.map(x=>({book:x.b.id,pages:x.pages}))})),edges:edges.map(e=>[e.from.k,e.to.k,e.t]),...data}
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
