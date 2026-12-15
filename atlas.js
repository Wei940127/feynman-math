import {read,store,indexBook,temporary} from './shelf.js?import=2'
import {knownEdition} from './lu7.js'
import {links,termKey} from './extract.js'
import {lessons} from './unit.js'
import {start,leave,lessonProgress} from './course.js?atlas=1'
import {study} from './study.js'
import {available,suggest} from './enrich.js'
const $=s=>document.querySelector(s),root=document.createElement('main')
root.id='atlas';root.hidden=true;document.body.append(root)
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(label,action,cls='')=>'<button class="'+cls+'" data-a="'+action+'">'+label+'</button>'
const fmt=(t,n=18)=>esc(t.length>n?t.slice(0,n)+'…':t)
let books=[],nodes=[],edges=[],api,cy,chosen,filter='',q='',view='graph',data={aliases:[],links:[],progress:{}},busy=false,stop=false,toast='',scope=[],selectedSrc=0
const courseIndex=n=>lessons.findIndex(l=>l.name===n.name)
const colors=['#c6d6d1','#eda953','#6c97d3','#20866e']
const phases=['已收录','学习中','已自查','迁移通过']
function status(n){
 const l=lessonProgress(courseIndex(n))
 return Math.max(l,n.level||0)
}
function build(){
 const aliases=new Map(data.aliases)
 function canonical(k){const visited=new Set();while(aliases.has(k)&&!visited.has(k)){visited.add(k);k=aliases.get(k)}return k}
 const index=new Map()
 for(const b of books)for(const raw of b.nodes){
  if(raw.hidden)continue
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
export async function setup(actions){
 api=actions
 $('#atlasLink').onclick=()=>{if(!busy)show()}
 $('#file').multiple=true
 root.addEventListener('click',e=>handle(e).catch(err=>api.message(reason(err))))
 try{await init();if(books.length&&!busy&&!$('#home').hidden)show()}
 catch{api.message('浏览器无法使用本地书架。请允许网站使用本地存储。')}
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
 const before=nodes.length,notes=[]
 for(const file of files){
  if(stop)break
  let b
  try{
   root.innerHTML='<section class="loading"><div class="kicker">本地书架 · '+(notes.length+1)+' / '+files.length+'</div><h2>'+esc(file.name)+'</h2><p id="scan">正在打开文件…</p><progress max="1" value="0"></progress>'+btn('停止导入','cancel')+'</section>'
   b=await knownEdition(file) || await api.parse(file)
   const exists=books.some(x=>x.id===b.id)
   const result=await indexBook(b,file,(n,msg)=>{if($('#scan')){$('#scan').textContent=msg+' · '+n+' / '+b.count+' 页';$('progress').value=n/b.count}},()=>stop,ocr)
 filter=files.length>1?'':result.id
   notes.push(result.edition?'已匹配鲁教版七上（2025 秋）· 210 页 · 6 章 · '+result.nodes.length+' 个索引节点':exists&&!ocr?'此书已在书架，已定位原记录':result.count+' 页 · 提取 '+result.nodes.length+' 个候选知识点')
  }catch(e){notes.push(stop?'已停止导入':esc(file.name)+' 导入失败：'+esc(reason(e)));console.warn(e)}
  finally{try{await b?.pdf?.destroy()}catch{}}
 }
 busy=false
 try{await init()}catch(e){notes.push('书架读取失败：'+esc(reason(e)))}
 toast=notes.join('　')+'　·　地图净增 '+(nodes.length-before)+' 个节点'
 q='';mode='all';chosen=null;view='graph';show()
}
function show(){
 clear();build()
 if(!books.some(b=>b.id===filter))filter=''
 const b=books.find(x=>x.id===filter)
 root.innerHTML=`<div class="atbar"><div><div class="kicker">知页　/　个人学习空间</div><h1>我的知识地图</h1></div><div>${btn('有理数课程','unit')}${btn('＋ 添加教材','add','primary')}</div></div>
 <div class="stats">${[['教材',books.length],['知识点',nodes.length],['知识联系',edges.length],['跨书节点',nodes.filter(n=>new Set(n.refs.map(r=>r.b.id)).size>1).length],['迁移通过',nodes.filter(n=>status(n)===3).length]].map(([label,v])=>'<span><b>'+v+'</b> '+label+'</span>').join('')}</div>
 ${temporary?'<p class="notice">当前为临时阅读模式。浏览器限制了本地存储或空间不足，本次新增教材和地图修改在刷新后会丢失。</p>':''}
 ${toast?'<p class="notice">'+toast+'</p>':''}
 <div class="atlasgrid"><aside><h3>我的书架</h3>${btn('全部教材','all',filter?'':'chosen')}
 ${books.map((t,j)=>btn('<span>'+fmt(t.title,25)+'</span><small>'+t.count+' 页 · '+t.nodes.length+' 个候选</small>','shelf:'+j,t===b?'chosen':'')).join('')}
 ${b?btn('阅读原文 ↗','read')+btn('补充知识点','manual')+btn('设备端 AI 补提','ai')+(b.nodes.some(n=>n.hidden)?btn('恢复隐藏的候选','restore'):'')+btn('移出书架','remove'):''}
 <hr><small>教材和学习档案只保存在当前浏览器。清理网站数据会丢失记录。</small>${btn('导出地图与档案','export')}${data.aliases.length?btn('撤销最近合并','undo'):''}
 </aside>
 <section class="space"><div class="controls"><input id="find" type="search" aria-label="搜索知识点" placeholder="搜索知识点…" value="${esc(q)}">${btn('局部','graph',view==='graph'?'chosen':'')}${btn('全图','full',view==='full'?'chosen':'')}${btn('列表','list',view==='list'?'chosen':'')}</div>
 <div class="controls"><select id="scope" aria-label="筛选节点"><option value="all">全部知识点</option><option value="shared">跨书节点</option><option value="pending">同名待核对</option><option value="active">继续学习</option><option value="new">尚未学习</option></select></div>
 ${b&&(b.empty.length||b.errors.length)?'<div class="notice">有 '+b.empty.length+' 页文字稀少，'+b.errors.length+' 页读取异常。'+btn('本机中文 OCR','ocr')+'</div>':''}
 <div id="chart"></div><div id="legend"></div>
 <small>箭头表示建议先修或应用，虚线表示同页、章节等线索。点击节点查看证据。</small></section>
 <aside id="inspector"></aside></div>
 <details><summary>怎样阅读这张图？</summary>术语、标题和定义由本机规则初筛，可能漏识或误识。内置数学与科学术语按规范名共享，其他同名标题留待核对。跨书比较请点“全部教材”。初始学习状态与出现次数无关，迁移通过仅指配套课程的迁移题。普通节点由学生自查。全文存储于本浏览器，不跨设备同步。</details>`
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
 (mode==='all'||mode==='shared'&&new Set(n.refs.map(r=>r.b.id)).size>1||mode==='pending'&&counts.get(n.name)>1||mode==='active'&&status(n)===1||mode==='new'&&!status(n)))
 chosen=scope.find(n=>n.k===chosen?.k)||scope.find(n=>n.level===1)||scope.find(n=>n.refs.length>1)||scope[0]
 selectedSrc=Math.max(0,chosen?.refs.findIndex(r=>r.b.id===filter)??0)
 $('#legend').innerHTML='<b>'+scope.length+' 个节点</b>'+phases.map((v,j)=>'<span><i style="background:'+colors[j]+'"></i>'+v+'</span>').join('')
 inspect()
 if(!scope.length){
  area.innerHTML='<div class="empty"><h2>'+(books.length?'没有匹配的节点':'把第一本书放进来')+'</h2><p>'+(books.length?'试试清空搜索、补充知识点或选择其他教材。':'全书解析后，你可以从任一知识点开始学习。')+'</p>'+btn('添加教材','add','primary')+'</div>';return
 }
 if(view==='list'){
  area.innerHTML='<div class="nodeList">'+scope.map(n=>btn('<span>'+esc(n.name)+'</span><small>'+phases[status(n)]+' · '+n.refs.length+' 条来源</small>','node:'+n.id,chosen===n?'chosen':'')).join('')+'</div>'
  return
 }
 const allowed=new Set(scope)
 const all=edges.filter(e=>allowed.has(e.from)&&allowed.has(e.to))
 // Keep labels readable for large books. Show a neighbourhood with shortcuts to the full list.
 const neighbours=new Set([chosen])
 for(let round=0;round<3&&neighbours.size<20;round++){
  const last=new Set(neighbours)
  for(const e of all)if(neighbours.size<20&&(last.has(e.from)||last.has(e.to))){neighbours.add(e.from);neighbours.add(e.to)}
 }
 for(const n of scope)if(neighbours.size<Math.min(scope.length,16))neighbours.add(n)
 if(view==='full'){neighbours.clear();scope.slice().sort((a,b)=>a.g-b.g).forEach(x=>neighbours.add(x))}
 const linksInView=all.filter(e=>neighbours.has(e.from)&&neighbours.has(e.to))
 const container=document.createElement('div')
 container.id='network';area.append(container)
 const width=area.clientWidth||650,height=area.clientHeight||500
 const order=[...neighbours],cols=Math.ceil(Math.sqrt(order.length*width/height*.8))
 cy=window.cytoscape({container,layout:{name:'preset',fit:true,padding:28},wheelSensitivity:.2,minZoom:.1,maxZoom:3,
 elements:[...order.map((n,j)=>({data:{id:'n'+n.id,label:n.name.slice(0,15),color:colors[status(n)]},position:{x:(j%cols)*162+Math.floor(j/cols)%2*32,y:Math.floor(j/cols)*115},classes:n===chosen?'focus':''})),
 ...linksInView.map(e=>({data:{source:'n'+e.from.id,target:'n'+e.to.id},classes:['先修','应用'].includes(e.t)?'direct':''}))],
 style:[
 {selector:'node',style:{label:'data(label)','font-size':17,'font-family':'Microsoft YaHei, sans-serif','text-valign':'center','text-wrap':'wrap','text-max-width':120,shape:'round-rectangle',width:132,height:58,'background-color':'data(color)',color:'#102f2a','border-width':2,'border-color':'white'}},
 {selector:'node.focus',style:{'border-width':4,'border-color':'#ce5629','font-weight':'bold'}},
 {selector:'edge',style:{width:1.5,'line-color':'#b5c8be','line-style':'dashed','curve-style':'bezier'}},
 {selector:'edge.direct',style:{width:2.5,'line-style':'solid','target-arrow-shape':'triangle','target-arrow-color':'#397869','line-color':'#397869'}}]})
 cy.on('tap','node',e=>select(nodes[+e.target.id().slice(1)]))
 area.insertAdjacentHTML('beforeend','<div class="zooms">'+(scope.length>order.length?btn('局部 '+order.length+' / '+scope.length+' · 查看全部','list'):'')+btn('−','minus')+btn('＋','plus')+btn('居中','fit')+'</div>')
}
function select(n){
 chosen=n;selectedSrc=Math.max(0,n.refs.findIndex(r=>r.b.id===filter))
 if(cy){cy.nodes().removeClass('focus');cy.getElementById('n'+n.id).addClass('focus')}
 inspect()
 if(innerWidth<920)$('#inspector').scrollIntoView({block:'start'})
}
function inspect(){
 const panel=$('#inspector'),n=chosen
 if(!n){panel.innerHTML='<h3>学习建议</h3><p>添加教材或选择一个知识点，查看原文与学习路线。</p>';return}
 const r=n.refs[selectedSrc],other=nodes.filter(x=>x.name===n.name&&x!==n)
 const near=related(n).sort((a,b)=>Number(b.t==='先修')-Number(a.t==='先修'))
 const prereq=near.find(e=>e.t==='先修'&&e.to===n&&status(e.from)<2)
 panel.innerHTML=`<small>${phases[status(n)]}　/　${esc(r.kind)}</small><h2>${esc(n.name)}</h2>
 ${prereq?btn('建议先看 · '+esc(prereq.from.name),'node:'+prereq.from.id):''}
 ${btn(courseIndex(n)>=0?'进入配套课 →':'开始八步学习 →','learn','primary')}
 <h4>教材出处 · ${n.refs.length}</h4>${n.refs.map((a,k)=>btn(fmt(a.b.title)+' · 第 '+a.p+' 页','ref:'+k,k===selectedSrc?'chosen':'')).join('')}
 <p class="quote">${esc(r.quote||'此页没有可用文字，请打开原文。')}</p>
 ${btn('翻到原文 ↗','open')}
 <details><summary>出现位置 · ${r.pages.length} 页</summary>${r.pages.map(p=>btn(p,'p:'+p)).join('')}</details>
 <h4>相关知识</h4>${near.map(e=>{const x=e.to===n?e.from:e.to;return btn('<small>'+(e.t==='先修'&&e.from===n?'后续':e.t)+'</small> '+esc(x.name),'node:'+x.id)}).join('')}
 ${other.length?'<h4>同名待核对</h4>'+other.map(x=>btn('对照 · '+fmt(x.refs[0].b.title),'compare:'+x.id)).join(''):''}
 ${btn('添加联系或合并','connect')}${n.refs.length>1?btn('单独保留此来源','split'):''}
 ${btn('修正此来源的名称','rename')}${btn('隐藏此候选','hide')}`
}
async function open(b,p){
 const f=await read('sources',b.id)
 if(!f)return api.message('请重新添加原教材。')
 const raw=await api.parse(f,b.id)
 raw.match=lessons.map(l=>b.nodes.find(n=>n.name===l.name)?.p)
 hideAtlas();api.open(raw,p)
}
async function handle(e){
 const button=e.target.closest('[data-a]');if(!button)return
 const [act,id]=button.dataset.a.split(':'),idx=+id
 if(act==='cancel'){stop=true;return}
 const b=books.find(t=>t.id===filter),n=chosen,r=n?.refs[selectedSrc]
 if(act==='add')$('#file').click()
 if(act==='unit'){hideAtlas();start()}
 if(act==='all'||act==='shelf'){filter=act==='all'?'':books[idx].id;mode='all';q='';chosen=null;show()}
 if(act==='graph'||act==='list'||act==='full'){view=act;show()}
 if(act==='node'){
  const target=nodes[idx]
  if(!scope.includes(target)){filter='';q='';mode='all';chosen=target;show()}
  else if(cy&&!cy.getElementById('n'+idx).length){chosen=target;draw()}
  else {select(target);if(view==='list')draw()}
 }
 if(act==='ref'){selectedSrc=idx;inspect()}
 if(act==='fit')cy.fit(undefined,28)
 if(act==='plus'||act==='minus')cy.zoom({level:cy.zoom()*(act==='plus'?1.3:.77),renderedPosition:{x:cy.width()/2,y:cy.height()/2}})
 if(act==='read'||act==='open'||act==='p')return open(act==='read'?b:r.b,act==='read'?1:idx||r.p)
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
 if(act==='learn'){
  if(courseIndex(n)>=0){hideAtlas();start(null,courseIndex(n));return}
  const progress=data.progress[r.k]??={level:1,notes:[],step:0}
  await save();cy?.destroy();cy=null
  study(root,n,r,related(n),progress,save,show,()=>open(r.b,r.p))
 }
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
