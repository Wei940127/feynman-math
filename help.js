const chapters=[
 ['快速上手','第一次用知页，先试这三步','从一本书里挑一个小问题，试着把它讲明白。',[
 ['打开一本教材','在「我的书桌」点「添加教材」，或把 PDF、TXT、Markdown 文件拖到上传区。没有文件时，可以点书桌下方的「第一章　有理数」体验课程。'],
 ['选一个想弄懂的知识点','翻到正在学的那一页，点右侧「本页」里的知识点。也可以搜全书，点结果就能翻到相关页。'],
 ['先看懂，再试着讲','点「探索这个知识点」，先读例子、动手试，再合上书讲给别人听。卡住时回到原页，找出自己漏掉的条件。']]],
 ['书桌与导入','找到我的教材','书架和阅读位置保存在当前浏览器里。',[
 ['导入或继续阅读','单本导入成功后直接打开课本。多本一起导入后，点「我的书桌」查看封面。输入书名或年级筛选，点封面续读。「继续阅读」打开最近一本。'],
 ['看懂进度条','封面下的进度条表示上次停留的页码。跳到最后一页也会改变进度，它不能说明知识掌握程度。'],
 ['管理一本书','进入「知识地图」，在「我的书架」选中教材，可以补充知识点、打开双栏课本或移出书架。移出前请保留教材原文件。']]],
 ['工作台','按自己的节奏阅读','打开教材后，用左边的工具栏查看目录、搜索知识点或回到自己做过标记的地方。',[
 ['调整分栏','在宽屏电脑上拖动中间的分隔条。双击恢复默认宽度。点「专注阅读」只看课本，点「显示知识点」恢复右栏。点「全屏」放大右栏，按 Esc 或点退出全屏返回。'],
 ['连续阅读','点「连续滚动」预览相邻两页。相邻页滚进阅读中心后会成为当前页，知识点同步更新。点「切换单页」恢复。'],
 ['收藏和批注','点「书签」收藏本页。点「批注」写本页的疑问。在 PDF 上选择颜色，点「手写」后直接画，点「撤笔」撤回本页最后一笔。记录保存在当前浏览器。']]],
 ['双栏阅读','让原文和知识点一起走','电脑左边看书、右边选知识点。手机上先看上方课本，再往下看知识点。',[
 ['目录与重建','在右侧选「目录」跳到章节。旧书可到知识地图选中教材，点「更新章节索引」。标题和页码由规则推断，可能有遗漏。扫描页可尝试 OCR。'],
 ['翻页和放大','点页码左右的箭头翻页，或输入页码按回车。PDF 可点「放大」，拖动滚动条查看细节。文件页码可能包含封面和前言。'],
 ['从书里找概念','点 PDF 上的绿色标记，查看对应知识卡。切换「本页」只看当前页，切换「全书」按页码浏览。没有标记时可直接搜索。'],
 ['从概念回到书里','点知识卡上的 P 页码切换出处。遇到「按页定位」，请在该页自行找原句。自动提取可能会把前言或练习中的提及也收进来。']]],
 ['高亮与摘录','把公式和图形做成自测卡','框选适用于 PDF，包括没有文字层的扫描页。',[
 ['框出重点','点「框选高亮」，用鼠标或手指拖过一个公式或图形，松开后检查预览，输入短名称并校正摘录文字。对扫描页可手填。选择「带着问题问老师」或「打开实验」。建议一张卡只框一个结论。'],
 ['用公式或图形做实验','输入 y = 2x + 3 或 y = x² 这样的简单整数系数表达式，图像会带入参数。图形可填“三角形”“平行投影”等名称，打开相应示范工具。工具不还原原图的尺寸和位置。'],
 ['回看这张卡','点「摘录」，选择刚才的名称，课本会跳回原页。点「取消高亮」可移除摘录，知识地图中的知识点仍保留。'],
 ['遮住，再揭晓','点「遮住原文，自测一下」，自己说出公式和适用条件，再点「揭晓原文」核对。试着换一组数字，看结论还成立吗？']]],
 ['数学实验室','把课本里的规律动起来','打开教材，点一个知识点，在右侧选择「做实验」。',[
 ['从问题出发','在上方写下猜想。拖动数轴或三角形的点，或调整滑块。试两组不同参数，观察什么发生了变化。猜想输入只在当前卡片内保留。'],
 ['切换工具','下拉菜单提供 32 件工具，涵盖数与运算、代数、函数、平面与空间几何、统计和概率等。没有匹配工具时会打开教材对照实验，输入改变的条件和观察结果。'],
 ['平行投影','拖动画面转动视角，调节光线、竹竿倾角和长度。点「投成点」「等长」「长影」对比三种情况。点「双竿对照」观察平行竹竿的影子。转动视角只改变观察方向。'],
 ['保存猜想和发现','先点「记录 A」，改变一个参数再点「记录 B」。比较数据，自己判断是否支持猜想，写下规律后再展开讲解。右栏按教材、页码和工具保存记录。重新打开可看到记录，滑块会恢复初值。'],
 ['让 AI 设计实验','在「问老师」里选择可用的中文模型，再回到「做实验」点「AI 设计另一种实验」。模型会参考知识点、页码和教材文字，使用已有工具或设计对照任务。请对照原文核实。没有模型也可以做离线实验。'],
 ['试试一次函数','选择一次函数，把 k 从 2 改成 −2。保持 b 不变，观察两条直线经过纵轴的位置。再试 k = 0，想想为什么它不再是一次函数。']]],
 ['问老师','对着这一页提问','在知识卡选「问老师」。展开「查看依据」核对页码和提取的文字。',[
 ['离线讲解与检索','默认使用内置讲解、原文检索和部分计算规则。点「讲解原理」「举个例子」「换种方式」「我没听懂」或自己提问。离线检索可能找不到合适答案。'],
 ['云端老师','仅在站点管理员配置服务后出现。选择后每次请求都要先检查准备发送的文字，确认后才交给云端服务及模型提供方。访问码由老师提供，切勿输入模型密钥。'],
 ['浏览器中文 AI','选用时需要支持中文的浏览器模型，可能需要下载。AI 会参考本页文字、例题、先修知识和最近两轮问答。关闭卡片后对话清空。'],
 ['本机 Ollama','请由设备管理员准备本地运行的中文模型，允许本站访问本机 127.0.0.1:11434。选择「本机 Ollama」，点连接后选模型。仅使用可信的本地模型。勾选附图会在提问或诊断时把整页图交给本机服务，需要视觉模型。'],
 ['核对答案','模型会收到教材片段、问题或讲解及相关学习反馈。请勿输入个人信息。AI 可能出错，尤其是扫描页和公式，请对照课本。连接失败时会显示离线提示。']]],
 ['讲解与验证','用自己的话讲，再换题试','在知识卡选「讲给我听」。',[
 ['检查讲解','讲清适用条件、理由和例子。点「检查我的讲解」，根据追问补充遗漏。诊断沿用本卡「问老师」选择的来源，离线检查仅识别表达线索。'],
 ['独立验证','匹配实验的概念有对应数字题。输入数字点「验证」，答错可根据提示重试。切换实验工具不会改变原知识点的验证题。'],
 ['查看记录','地图可以筛选「待补强」与「验证题通过」。展开节点的最近验证记录查看错题。已匹配的跨书知识点共享记录，单道题通过不代表掌握全章。']]],
 ['费曼学习法','怎样学懂一个知识点？','「探索这个知识点」进入分步学习。人教版七上有理数有配套互动课程，其他知识点主要提供原文和自学任务。',[
 ['① 为什么学　② 起点诊断','先看生活中的问题，再检查自己会不会所需的基础。例如记录水位变化，先分清向上和向下。'],
 ['③ 动手探索　④ 理解原文','先试一种办法，再对照教材或课程讲解。比如画一条数轴，标出上升 3 厘米和下降 3 厘米。'],
 ['⑤ 换个角度　⑥ 分层练习','试着用图、算式或生活例子表达同一件事。先做基础题，再改变一个条件，检查答案。'],
 ['⑦ 合书讲解　⑧ 迁移自查','假装同桌第一次听说正负数，用自己的话讲清楚零点和方向。再把水位换成气温，解释零下 3 度是什么意思。']]],
 ['知识地图','把几本书里的知识连起来','从顶部「知识地图」进入。先找到一个概念，再看它和谁有关。',[
 ['选择范围','点一本书只看这本教材，点「全部教材」再选「跨书节点」寻找多本教材共有的知识点。'],
 ['选择视图','「聚焦」看直接联系，「全景」看整体结构，「列表」适合按名称查找。实线代表先修、应用等联系，虚线可能只表示在同页或同章出现。'],
 ['核对来源','点节点查看出处，回到原文核实。遇到遗漏，可在左侧选中教材后点「补充知识点」，填名称和文件页码。']]],
 ['笔记与保存','留下自己的推理过程','阅读笔记、课程档案和地图有各自的入口。',[
 ['给这一页写笔记','阅读时点「本页练习与笔记」，填写主题和想法。从探索到讲解、查漏、迁移，回答会按页保存。切回「知识点」继续阅读。'],
 ['回顾与导出','顶部「学习笔记」可查看已写的回答，有记录时可导出 Markdown。「有理数 · 查看学习档案」可回顾配套课程。'],
 ['换设备前','在「知识地图」点「导出地图与档案」，并单独导出笔记。导出文件不含原教材，也不能自动恢复整个书桌。请保留原件，不要清除本站数据。']]],
 ['常见问题','遇到问题时先看这里','仍然解决不了，可以到「意见反馈」描述操作过程。',[
 ['为什么上传失败？','检查格式和文件是否能正常打开。加密 PDF 请使用可直接阅读的副本。确认浏览器允许本地存储、磁盘空间充足，再单独导入。'],
 ['怎么找不到以前的书？','请用原设备、原浏览器、原用户配置访问同一网址。无痕窗口关闭或本站数据被清除后，可能需要重新导入。'],
 ['为什么只有整页，没有关键词？','扫描页可能无法提取文字。可手动框选，或到知识地图选中教材，有「本机中文 OCR」按钮时可尝试识别。识别结果请对照原书。'],
 ['为什么没有 AI 讲解？','设备端功能取决于浏览器和中文模型支持。不可用时仍可阅读、摘录、自测和使用内置课程。']]],
 ['档案与复习','我的理解有哪些变化？','从书桌进入「学习档案」和「自由实验室」。',[
 ['保存讲解','在知识卡的「讲给我听」检查讲解，每个知识点保留第一次及最近的讲解，共最多十次。这里也能回顾知识卡实验和最近十五次验证题。内置单元记录在「学习笔记」的有理数档案。'],
 ['订正与复习','答错后可做基础小题或自评卡点。建议仅供参考。订正后在第 1、3、7、14、30 天的间隔安排复习，之后每 30 天一次。提前答对不重复延后复习日。到期回书桌点「今天回顾」。'],
 ['自由实验室','在两个实验区选择同一工具或不同工具，写下自己的研究问题，分别记录 A、B 两组观察。自由实验单独存放在本机。']]],
 ['意见反馈','哪里不好用？','写下你想改进的地方。这里不会自动发送内容。',[]]
]
const $=s=>document.querySelector(s)
const root=document.createElement('main')
root.id='helpPage';root.hidden=true;document.body.append(root)
root.innerHTML=`<div class="helpBar"><h1>知页使用指南</h1><button id="helpBack">← 返回原页面</button></div>
<div class="helpLayout"><aside aria-label="指南目录"></aside><section id="helpContent" tabindex="-1"></section></div>`
const panel=$('#helpContent'),menu=$('#helpPage aside')
let y=0
function show(i){
 const [name,title,lead,steps]=chapters[i]
 Array.from(menu.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 panel.innerHTML=`<small>知页　/　${name}</small><h2>${title}</h2><p>${lead}</p>
 ${steps.map(([label,text],j)=>`<div class="helpStep"><b>${j+1}</b><div><h3>${label}</h3><p>${text}</p></div></div>`).join('')}`
 if(i===0||name==='高亮与摘录'){
  panel.insertAdjacentHTML('beforeend',`<div class="tryBook"><div><small>试一试 · 模拟课本</small><p>气温从 −3 ℃ 上升 5 ℃</p><button id="tryTerm">−3 + 5 = 2 ℃</button></div><div id="tryCard" aria-live="polite">点一下标黄的算式，取出一张知识卡。</div></div>`)
  $('#tryTerm').onclick=()=>{
   $('#tryCard').innerHTML='<strong>有理数的加法</strong><p>先走 3 步到零，还剩几步？</p><button class="primary" id="tryHide">遮住算式</button>'
   $('#tryHide').onclick=e=>{
    const hidden=$('#tryTerm').classList.toggle('masked')
    $('#tryTerm').textContent=hidden?'？ + ？ = ？':'−3 + 5 = 2 ℃'
    e.target.textContent=hidden?'揭晓算式':'遮住算式'
   }
   $('#tryTerm').classList.remove('masked');$('#tryTerm').textContent='−3 + 5 = 2 ℃'
  }
 }
 if(!steps.length)feedback()
 else{
  panel.insertAdjacentHTML('beforeend',`<div class="helpBottom"><button id="toFeedback">写反馈</button><button class="primary" id="helpNext">下一节 · ${chapters[i+1][0]} →</button></div>`)
  $('#helpNext').onclick=()=>show(i+1)
  $('#toFeedback').onclick=()=>show(chapters.length-1)
 }
 window.scrollTo(0,0);panel.focus({preventScroll:true})
}
chapters.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>show(i);menu.append(b)
})
function feedback(){
 panel.insertAdjacentHTML('beforeend',`<form id="ideas">
 <label>反馈类型<select><option>使用问题</option><option>功能建议</option><option>教材与讲解纠错</option><option>其他意见</option></select></label>
 <label>具体描述<textarea required maxlength="800" rows="6" placeholder="我在哪个页面？点了什么？实际发生了什么？我希望怎样改进？"></textarea></label>
 <small role="status" id="ideaState"></small>
 <p>草稿只留在本机。GitHub 反馈公开可见，需要登录并在新页面确认提交。请勿填写姓名、学校、联系方式或教材原文。</p>
 <button type="button" id="copyIdea">复制反馈</button><button class="primary">前往 GitHub 公开反馈 ↗</button></form>`)
 const form=$('#ideas'),kind=$('#ideas select'),text=$('#ideas textarea'),status=$('#ideaState'),key='zhiye:feedback'
 try{
  const draft=JSON.parse(localStorage.getItem(key))
  if(draft){text.value=draft.body;kind.value=draft.type;status.textContent='已恢复本机草稿'}
 }catch{}
 form.oninput=()=>{
  try{localStorage.setItem(key,JSON.stringify({type:kind.value,body:text.value}));status.textContent='草稿已保存在本机'}
  catch{status.textContent='无法保存草稿，请先复制内容。'}
 }
 const body=()=>kind.value+'\n'+text.value.trim()
 $('#copyIdea').onclick=async()=>{
  if(!text.value.trim())return text.focus()
  try{await navigator.clipboard.writeText(body());status.textContent='已复制，可粘贴给老师或开发者。'}
  catch{text.select();status.textContent='请手动复制选中文字。'}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(!text.value.trim())return text.focus()
  const url=new URL('https://github.com/Wei940127/feynman-math/issues/new')
  url.searchParams.set('title','[知页] '+kind.value)
  url.searchParams.set('body',text.value.trim())
  window.open(url.href,'_blank','noopener,noreferrer')
 }
}
function closeGuide(){
 if(root.hidden)return
 root.hidden=true;document.body.classList.remove('guiding')
 $('#method').classList.remove('active');window.scrollTo(0,y);$('#method').focus({preventScroll:true})
}
$('#method').onclick=()=>{
 if(!root.hidden)return closeGuide()
 y=window.scrollY;root.hidden=false;document.body.classList.add('guiding');$('#method').classList.add('active');show(0)
}
$('#helpBack').onclick=closeGuide
for(const id of ['#desk','#atlasLink','#logo','#notes'])$(id).addEventListener('click',closeGuide,true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeGuide()})
