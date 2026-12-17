import {download} from './backup.js'
function add(parent,tag,text,run){
 const e=document.createElement(tag);e.textContent=text;parent.append(e);if(run)e.onclick=run;return e
}
function open(title){
 const dlg=document.createElement('dialog');dlg.className='portfolio'
 const bar=add(dlg,'div','');bar.className='folioBar';add(bar,'h2',title)
 add(bar,'button','关闭 ×',()=>dlg.close())
 document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal()
 return dlg
}
export function directory(nodes,phases,status,jump){
 const dlg=open('分层地图')
 const field=add(dlg,'select','')
 for(const name of ['全部知识点','跨书节点','待补强','尚未学习'])add(field,'option',name)
 const tree=add(dlg,'div','');tree.className='tree'
 function draw(){
  tree.replaceChildren()
  const groups=new Map()
  for(const n of nodes){
   const i=field.selectedIndex
   if(i===1&&new Set(n.refs.map(r=>r.b.id)).size<2||i===2&&status(n)!==4||i===3&&status(n)!==0)continue
   const ref=n.refs[0]
   const topic=['数与运算','式与方程','函数与坐标','图形与几何','统计与概率','跨学科','教材主题'][n.g]||'教材主题'
   const sub=ref.chapter||ref.kind?.split(' · ')[1]||ref.section||ref.b.title
   if(!groups.has(topic))groups.set(topic,new Map())
   const chapters=groups.get(topic)
   if(!chapters.has(sub))chapters.set(sub,[])
   chapters.get(sub).push(n)
  }
  if(!groups.size)add(tree,'p','当前范围没有匹配的知识点。')
  for(const [name,chapters] of groups){
   const group=add(tree,'details','');add(group,'summary',name+' · '+chapters.size+' 组')
   for(const [chapter,list] of chapters){
    const folder=add(group,'details','');add(folder,'summary',chapter+' · '+list.length+' 个知识点')
    for(const n of list)add(folder,'button',n.name+' · '+phases[status(n)],()=>{dlg.close();jump(n)})
   }
  }
 }
 field.onchange=draw;draw()
}
export function records(books,data,notes,save,visit,topicHome){
 const host=document.getElementById('journal');host.replaceChildren()
 const rows=()=>{
  const unique=new Map()
  for(const b of books)for(const n of b.nodes){
   const e=data.practice?.[n.k]
   if(e&&!n.hidden&&(!unique.has(n.k)||b.id===e.book))unique.set(n.k,{n,b,e})
  }
  return [...unique.values()]
 }
 add(host,'button','错题实验室',()=>{
  const dlg=open('错题实验室')
  add(dlg,'p','先回忆当时的思路，再到原知识点换题验证。后续答对一次会标记为已再验证。')
  let count=0
  for(const {n,b,e} of rows())for(const [i,t] of (e.trials||[]).entries()){
   if(t.ok)continue
   count++
   const box=add(dlg,'details','')
   const verified=e.trials.slice(i+1).some(q=>q.ok)
   add(box,'summary',n.name+' · '+(verified?'已再验证':'待订正')+'　'+t.task)
   if(topicHome)add(box,'button','知识主页',()=>{dlg.close();topicHome(b,n,t.page)})
   add(box,'p','原回答　'+t.response)
   for(const [key,label] of [['thinking','我当时怎么想的'],['reason','错误发生在哪里'],['revision','现在怎样解释']]){
    const field=add(box,'textarea','');field.rows=2;field.placeholder=label;field.ariaLabel=label;field.value=t[key]||''
    field.oninput=()=>{t[key]=field.value;save()}
   }
   if(/乘方|平方|负数/.test(n.name)){
    const x=add(box,'input','');x.type='range';x.min=1;x.max=10;x.value=3
    const out=add(box,'p','')
    x.oninput=()=>{const v=Number(x.value);out.textContent='−'+v+'² = −'+v*v+'　而 (−'+v+')² = '+v*v};x.oninput()
   }
   add(box,'button','到原知识点验证 →',()=>{dlg.close();visit(b,n)})
  }
  if(!count)add(dlg,'p','暂时没有知识卡验证错题。')
 })
 function report(family){
  const title=family?'近七天学习报告':'我的数学书',dlg=open(title)
  const buttons=add(dlg,'div',''),body=add(dlg,'div','');body.className='myPages'
  const lines=[]
  function line(tag,t){
   add(body,tag,t)
   lines.push(({h1:'# ',h2:'## ',h3:'### '})[tag]?({h1:'# ',h2:'## ',h3:'### '})[tag]+t:t)
  }
  line('h1',title)
  if(family){
   const since=Date.now()-7*86400000
   const active=rows().map(r=>({...r,tries:(r.e.trials||[]).filter(t=>t.time>=since),talks:(r.e.versions||[]).filter(v=>v.time>=since)})).filter(r=>r.tries.length||r.talks.length)
   const attempts=active.flatMap(r=>r.tries)
   line('p','最近 7 天有记录的知识点 '+active.length+' 个　验证 '+attempts.length+' 次　答对 '+attempts.filter(t=>t.ok).length+' 次　讲解检查 '+active.flatMap(r=>r.talks).length+' 次')
   line('p','只统计本机保留的知识卡记录。每个知识点最多保留 15 次验证和 10 版讲解。结果不代表完整学习时间或掌握程度。')
   for(const r of active){
    line('h3',r.n.name)
    line('p','验证答对 '+r.tries.filter(t=>t.ok).length+' / '+r.tries.length+'　讲解 '+r.talks.length+' 次')
    if(r.tries.at(-1)?.ok===false)line('p','建议一起核对这道题的条件。'+r.tries.at(-1).task)
   }
  }else{
   const list=notes()
   const toc=add(body,'details','');toc.open=true;add(toc,'summary','目录')
   for(const b of books){
    const m=data.reading?.[b.id]||{}
    line('h2',b.title)
    const heading=body.lastChild;add(toc,'button',b.title,()=>heading.scrollIntoView({block:'center'}))
    const pages=new Map()
    function collect(p,v){if(!pages.has(p))pages.set(p,[]);pages.get(p).push(v)}
    for(const r of list)if(r.key.startsWith('zhiye:1:'+b.id+':'))collect(r.num,[r.topic,...r.answers].filter(Boolean).join('\n'))
    for(const [p,txt] of Object.entries(m.notes||{}))if(txt)collect(+p,txt)
    for(const [p,strokes] of Object.entries(m.strokes||{}))if(strokes.length)collect(+p,strokes)
    for(const [k,batch] of Object.entries(m.experiments||{})){
     const [,p]=JSON.parse(k)
     for(const [name,e] of Object.entries(batch))if(e.samples?.length||e.summary){
      collect(p,[name,e.prediction,...e.samples,e.verdict,e.summary].filter(Boolean).join('\n'))
      for(const [i,url] of (e.pictures||[]).entries())if(/^data:image\/(webp|png);base64,/.test(url))collect(p,{url,label:name+' '+(i?'B':'A')})
     }
    }
    for(const [k,r] of Object.entries(m.journeys||{})){
     const [key,p]=JSON.parse(k)
     if(r.guide?.answers.some(Boolean))collect(p,[b.nodes.find(n=>n.k===key)?.name,...r.guide.answers].filter(Boolean).join('\n'))
    }
    for(const row of rows())if(row.b.id===b.id){
     const {e,n}=row
     for(const v of (e.versions||[]).filter(v=>v.story!==e.story))collect(n.p,n.name+' · 以前的理解\n'+v.story)
     if(e.story)collect(n.p,n.name+' · 我的讲解\n'+e.story)
     for(const t of e.trials||[])if(t.revision)collect(t.page,t.task+'\n我的修正　'+t.revision)
    }
    for(const [p,items] of [...pages].sort(([a],[b])=>a-b)){
     line('h3','第 '+p+' 页')
     for(const v of items)if(typeof v==='string')line('p',v)
     else if(v.url){
      const img=add(body,'img','');img.alt=v.label;img.src=v.url
      lines.push('!['+v.label+']('+v.url+')')
     }else{
      const c=add(body,'canvas','');c.width=500;c.height=600
      const ctx=c.getContext('2d')
      for(const stroke of v){
       ctx.beginPath();ctx.strokeStyle=stroke.color;ctx.lineWidth=2
       for(const [x,y] of stroke.points)ctx.lineTo(x*.5,y*.6)
       ctx.stroke()
      }
      lines.push('手写批注请查看打印版。')
     }
    }
    if(!pages.size)line('p','还没有写下自己的发现。')
   }
  }
  add(buttons,'button','导出 Markdown',()=>download(new Blob([lines.join('\n\n')],{type:'text/markdown'}),title+'.md'))
  add(buttons,'button','打印或存为 PDF',()=>window.print())
 }
 add(host,'button','我的数学书',()=>report(false))
 add(host,'button','家长与教师报告',()=>report(true))
}
