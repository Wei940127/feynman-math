const $=s=>document.querySelector(s), el=(tag,str,parent)=>{const n=document.createElement(tag);n.textContent=str;parent.append(n);return n}
const paths={note:'M5 3H20V21H5ZM9 3V21M12 9H17M12 13H16',upload:'M12 16V3M6 9L12 3L18 9M3 15V20Q3 21 5 21H19Q21 21 21 20V15',lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17'}
for(const i of document.querySelectorAll('i')){
 const k=i.dataset.icon
 i.innerHTML='<svg width="'+({upload:32,note:18,lock:15}[k])+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+paths[k]+'"/></svg>'
}
const names=['探索','讲解','查漏','迁移']
const steps=['先试一试','合书讲解','回看查漏','换题验证']
import {start,leave} from './course.js'
import {lessons} from './unit.js'
const overview=['认识学习路线','探索与讲授','练习与讲解','迁移与自查']
const guide=['先看六个知识点，试一道起点题，缺什么就补什么。','移动数轴上的点，再从生活和数学两个角度理解。','完成两级练习，合上书讲一遍，比较后修改。','到新情境里检验想法，用综合任务找到薄弱点。']
overview.forEach((s,j)=>{
 const card=el('section','',$('#cards')),h=el('h3','',card);el('em','0'+(j+1),h);h.append(s);el('p',guide[j],card)
 el('button',names[j],$('#tabs')).onclick=()=>go(j)
})
const generic=['这一页试图解决什么问题？选一个最简单的例子，你会怎样开始？','假设同伴第一次听说这个主题。用一个具体例子说明它有什么用，再解释为什么成立。','对照你刚才的讲解与原页。哪一句缺少理由？补上关键条件，再用自己的话改写。','改变例子里的一个条件。先预测结论，再给出推理或反例，说明原来的办法是否仍然适用。']
const prompts=[
 [/相反数/,['向东走 4 米再向西走 4 米。位置变化和路程一样吗？','不用“相反数”这个词，讲讲为什么两个变化可以抵消。','你有没有交代正方向？回看原页，补清楚 0 和 8 分别表示什么。','先向西走 6 米，再向东走 5 米。画图检查最终位置和总路程。']],
 [/有理数的加法|正负数|负数加/,['从 −3 ℃ 升高 5 ℃，你会怎么算？能用数轴以外的方法检查吗？','给同伴讲讲为什么升高 5 ℃ 后是 2 ℃。能用“先到零，再继续”的想法解释吗？','对照课文，你说清楚了起点、方向和越过零之后还剩几步吗？补写最难讲的一步。','仍从 −3 ℃ 出发，只升高 2 ℃。有人说“升温就一定在零上”，怎样检验这句话？']],
 [/方程/,['找出一个未知量，先试两个数。哪一个更接近满足等式？','举例讲讲，为什么等式两边要做相同的可逆运算？','把结果代回原式。确认它是解，与说明有没有别的解，分别需要什么？','改变一个常数，再求解并代回检查。原来的每一步仍然成立吗？']],
 [/三角形|全等|平行线/,['画出图形，标记已知条件。哪些关系只是看起来成立？','用自己的话讲出一个结论，并逐步说明每一步的依据。','对照原图和文字，检查有没有误用图中未给出的关系。','去掉一个条件，尝试画出反例。还能得到原结论吗？']],
 [/函数/,['挑两个输入，找出对应的输出。哪些输入有实际意义？','不用公式，讲讲一个量怎样随另一个量变化。','核对变量的含义、取值范围和单位。有没有被忽略的边界？','改变一个参数，先预测变化，再列表或画图检查。']]
]
let book,num,step,record,revision=0,timer
const memory=new Map(),prefix='zhiye:1:'
function message(t){clearTimeout(timer);$('#status').textContent=t;$('#status').hidden=false;timer=setTimeout(()=>$('#status').hidden=true,3800)}
function read(key){try{return memory.get(key)||JSON.parse(localStorage.getItem(key))}catch{return memory.get(key)}}
function save(){
 if(!record)return
 record.topic=$('#topic').value;record.answers[step]=$('#answer').value;record.step=step;record.time=Date.now()
 memory.set(record.key,record)
 try{localStorage.setItem(record.key,JSON.stringify(record));$('#saved').textContent='已保存在本机'}catch{$('#saved').textContent='仅本次有效，请导出'}
}
function hint(){
 const topic=$('#topic').value.trim()
 $('#hint').textContent=(prompts.find(([re])=>re.test(topic))?.[1]||generic)[step]
 $('#answer').placeholder=['我的猜想和尝试…','打个比方…','原来我漏掉了… 现在我会这样讲…','我改变了… 验证后发现…'][step]
}
function go(i){
 if(!record)return
 step=i;$('#paper').hidden=i===1;$('#closed').hidden=i!==1
 $('#task').textContent=steps[i];hint()
 Array.from($('#tabs').children).forEach((b,j)=>b.classList.toggle('on',i===j))
 $('#answer').value=record.answers[i]
 $('#recall').hidden=i!==2||!record.answers[1];$('#recall').textContent='刚才的讲解\n'+record.answers[1]
 $('#last').disabled=!i;$('#forward').textContent=i===3?'回顾本页':'下一步 →'
 $('#check').textContent=['可以画图、试数，或写下还没弄明白的问题。','卡住也可以写下来，下一步会打开原页。','检查条件、例子和理由是否一致。','一个例子能否说明所有情况？'][i]
}
$('#peek').onclick=()=>{$('#paper').hidden=false;$('#closed').hidden=true}
$('#answer').oninput=save;$('#topic').oninput=()=>{hint();save()}
$('#last').onclick=()=>go(step-1)
$('#forward').onclick=()=>{
 if(!record)return
 if(!$('#answer').value.trim())return message('先写下你的想法或疑问，也可以点上方标签自由切换。')
 save()
 if(step<3)go(step+1)
 else{modal('本页学习回顾');showNote(record);if(num<book.count)el('button','继续下一页 →',$('#content')).onclick=()=>{$('dialog').close();page(num+1)}}
}
async function page(n){
 if(!Number.isInteger(n)||n<1||n>book.count){$('#page').value=num;return}
 let rev=++revision;record=null;num=n;$('#page').value=n;$('#prev').disabled=n===1;$('#next').disabled=n===book.count
 $('#paper').hidden=false;$('#closed').hidden=true;$('.coach').inert=true;$('.coach').style.opacity=.35
 const canvas=$('canvas'),article=$('article')
 canvas.hidden=true;article.hidden=false;article.textContent='正在读取…';$('#zoom').hidden=!book.pdf
 let str=''
 try{
 if(book.pdf){
 const p=await book.pdf.getPage(n)
 if(rev!==revision)return
 const size=p.getViewport({scale:1}),view=p.getViewport({scale:Math.min(1600/size.width,2500/size.height)})
 const c=document.createElement('canvas');c.width=view.width;c.height=view.height
 await p.render({canvasContext:c.getContext('2d'),viewport:view}).promise
 const items=(await p.getTextContent().catch(()=>({items:[]}))).items
 str=items.map(x=>x.str+(x.hasEOL?'\n':'')).join('')
 if(rev!==revision)return
 canvas.width=c.width;canvas.height=c.height;canvas.getContext('2d').drawImage(c,0,0);canvas.hidden=false;article.hidden=true
 }else{
 str=book.pages[n-1];article.textContent=''
 const lines=str.split('\n')
 if(lines[0].length<55)el('h2',lines.shift().replace(/^#+\s*/,''),article)
 article.append(lines.join('\n'))
 }
 }catch{if(rev!==revision)return;article.textContent='这页无法显示，请尝试其他页或重新导出 PDF。'}
 $('#paper').scrollTop=0;$('#paper').scrollLeft=0
 const key=prefix+book.id+':'+n
 const topic=str.split('\n').map(x=>x.replace(/^#+\s*/,'').trim()).find(x=>x.length>=2&&x.length<36&&!/^\d+$/.test(x))||''
 record=read(key)||{key,title:book.title,num:n,topic,answers:['','','',''],step:0}
 $('#topic').value=record.topic;$('#saved').textContent=record.time?'已载入笔记':''
 $('.coach').inert=false;$('.coach').style.opacity=1
 go(record.step)
}
function openBook(b){
 book?.pdf?.destroy();book=b;$('#home').hidden=true;$('#reader').hidden=false;$('#title').textContent=b.title;$('#total').textContent=b.count;$('#page').max=b.count
 $('canvas').className='';$('#zoom').textContent='放大';window.scrollTo(0,0);page(1)
}
$('#demo').onclick=()=>start()
$('#courseLink').onclick=()=>start({page,match:book.match})
$('#outline').onclick=()=>outline(book)
async function outline(b,all=false){
 modal('教材目录与知识点')
 const p=el('p','在本机识别标题…',content)
 if(!b.entries||all){
 b.entries??=[];b.match??=[]
 const words=['正数和负数','有理数的分类','数轴','相反数','绝对值','有理数的大小比较']
 for(let n=(b.scanned||0)+1;n<=(all?b.count:Math.min(b.count,40));n++){
 if(b!==book||!p.isConnected||!$('dialog').open)return
 b.scanned=n
 if(n%5===0)p.textContent='正在本机读取第 '+n+' / '+b.count+' 页。关闭可暂停。'
 let t=b.pages?.[n-1]||''
 if(b.pdf)try{
 const pg=await b.pdf.getPage(n)
 t=(await pg.getTextContent()).items.map(v=>v.str+(v.hasEOL?'\n':'')).join('')
 }catch{continue}
 const a=t.normalize('NFKC').replace(/\s/g,'')
 if(/目录第一章有理数.*第二章有理数的运算/.test(a)&&a.includes('正数和负数')&&a.includes('有理数及其大小比较')&&b.count>=30&&n===5){
 b.match=[9,14,16,18,20,22]
 }
 if(!a.includes('目录')){
 words.forEach((w,k)=>{if(a.includes(w)&&!b.match[k])b.match[k]=n})
 const title=t.split('\n').map(x=>x.replace(/^#+\s*/,'').trim()).find(x=>x.length>=2&&x.length<35&&!b.entries.some(z=>z.title===x))
 if(title&&!b.entries.some(z=>z.title===title))b.entries.push({n,title})
 }
 }
 }
 if(book!==b||!p.isConnected)return
 p.textContent='已初筛 '+b.scanned+' / '+b.count+' 页，页码按文件计算。扫描页可直接阅读。'
 if(b.scanned<b.count)el('button','继续提取全书标题',content).onclick=()=>outline(b,true)
 if(b.match.some(Boolean)){
 el('button','进入配套课程 · 人教版有理数 →',content).onclick=()=>{$('dialog').close();$('#courseLink').click()}
 el('p','以下为可能相关的原文页，配套课程使用独立编写的例题。',content)
 lessons.forEach((x,k)=>{if(b.match[k])jump(x.name,b.match[k])})
 }
 el('h3','原文标题预览',content)
 if(!b.entries.length)el('p','未识别到标题。可手动翻页，或在工具栏选择有理数课程。',content)
 b.entries.forEach(x=>jump(x.title,x.n))
 function jump(title,n){el('button',title+' · 第 '+n+' 页',content).onclick=()=>{$('dialog').close();page(n)}}
}
$('#prev').onclick=()=>page(num-1);$('#next').onclick=()=>page(num+1)
$('#page').onchange=e=>page(Number(e.target.value))
$('#zoom').onclick=e=>e.currentTarget.textContent=$('canvas').classList.toggle('large')?'还原':'放大'
$('#back').onclick=$('#desk').onclick=$('#logo').onclick=()=>{leave();revision++;book?.pdf?.destroy();book=null;record=null;$('#reader').hidden=true;$('#home').hidden=false;window.scrollTo(0,0)}
async function upload(f){
 if(!f)return
 if(!/\.(pdf|txt|md|markdown)$/i.test(f.name))return message('请选择 PDF、TXT 或 Markdown 文件。')
 $('#pick').disabled=true;message('正在本机打开教材…')
 try{
 const data=await f.arrayBuffer()
 const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).join('-')
 const b={title:f.name,id}
 if(/\.pdf$/i.test(f.name)){
 const pdf=await import('./vendor/pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs'
 const assets=new URL('./vendor/',import.meta.url).href
 b.pdf=await pdf.getDocument({data,cMapUrl:assets+'cmaps/',cMapPacked:true,standardFontDataUrl:assets+'standard_fonts/',wasmUrl:assets+'wasm/',isEvalSupported:false}).promise;b.count=b.pdf.numPages
 }else{
 let t=new TextDecoder().decode(data);if(t.includes('�'))t=new TextDecoder('gb18030').decode(data)
 b.pages=[]
 for(let chunk of t.trim().split(/\f|\n(?=#{1,3} )/)){
 while(chunk.length>1300){let cut=chunk.lastIndexOf('\n',1300);if(cut<600)cut=1300;b.pages.push(chunk.slice(0,cut));chunk=chunk.slice(cut).trimStart()}
 if(chunk.trim())b.pages.push(chunk)
 }
 b.count=b.pages.length
 }
 if(!b.count)return message('没有找到可阅读的内容。')
 $('#status').hidden=true;openBook(b);outline(b)
 }catch(e){message(e.name==='PasswordException'?'请使用未加密的 PDF。':'打开失败，请检查文件是否完整并使用 HTTPS 或 localhost。')}
 finally{$('#pick').disabled=false}
}
$('#pick').onclick=()=>$('#file').click()
$('#file').onchange=e=>{upload(e.target.files[0]);e.target.value=''}
const drop=$('#drop')
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
drop.ondragleave=()=>drop.classList.remove('over')
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');if(!$('#pick').disabled)upload(e.dataTransfer.files[0])}
const content=$('#content')
function modal(t){$('#modalTitle').textContent=t;content.replaceChildren();if(!$('dialog').open)$('dialog').showModal()}
$('#close').onclick=()=>$('dialog').close()
$('#method').onclick=()=>{modal('怎样用知页学习？');overview.forEach((s,i)=>{el('h3',(i+1)+'  '+s,content);el('p',guide[i],content)});el('p','完整教学目前覆盖人教版七上第一章。其他章节可使用原文阅读与四步笔记。设备端 AI 需浏览器支持中文模型，默认使用本地课程讲解。',content)}
function showNote(r){
 el('h3',r.title+' · 第 '+r.num+' 页',content);el('p',r.topic,content)
 r.answers.forEach((a,i)=>el('pre',steps[i]+'\n'+(a||'尚未填写'),content))
}
$('#notes').onclick=()=>{
 modal('学习笔记')
 el('button','有理数 · 查看学习档案',content).onclick=()=>{$('dialog').close();start(book?{page,match:book.match}:null);$('#unit [data-do="archive"]').click()}
 let keys=new Set(memory.keys());try{Object.keys(localStorage).filter(k=>k.startsWith(prefix)).forEach(k=>keys.add(k))}catch{}
 const list=Array.from(keys,read).filter(Boolean).sort((a,b)=>b.time-a.time)
 if(!list.length)return el('p','还没有笔记。打开教材，写下第一个想法后就会自动保存。',content)
 el('p','重新选择同一份教材即可回到相应页。清理浏览器数据前请导出笔记。',content)
 el('button','导出全部 Markdown ↓',content).onclick=()=>{
 const md=list.map(r=>'## '+r.title+' · 第 '+r.num+' 页\n\n'+r.topic+'\n\n'+r.answers.map((a,j)=>'### '+steps[j]+'\n\n'+a).join('\n\n')).join('\n\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown'}));a.download='知页学习笔记.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 for(const r of list){
 const d=el('details','',content);el('summary',r.title+' · 第 '+r.num+' 页 '+r.topic,d)
 if(book&&r.key===prefix+book.id+':'+r.num)el('button','回到这页',d).onclick=()=>{$('dialog').close();page(r.num)}
 r.answers.forEach((a,j)=>{if(a)el('pre',steps[j]+'\n'+a,d)})
 }
}
