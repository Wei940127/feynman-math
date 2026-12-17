import {fields,subjectOf} from './subjects.js'
const prompts={
 历史:'按时间排事件。哪些只有先后关系，哪些有因果证据？',
 生物:'找出结构、过程和功能。缺少一个条件会怎样？',
 物理:'选一个能改变的量。保持什么不变，才能公平比较？',
 英语:'找出主语与动词。换一个时间或人物重写这句话。',
 语文:'找出一句支持你理解的原文。换个角色会怎样描述？',
 地理:'比较两个地点。除了位置，还有什么影响结果？',
 化学:'分清观察到的现象和推断。哪些证据能支持推断？',
 编程:'写出输入和预期输出。换成空输入时会发生什么？',
 哲学:'找出前提和结论。试着构造一个反例。',
 心理学:'分清观察与解释。还有什么可能的解释？',
 经济学:'选择一个会改变的条件。哪些假设必须保持不变？'
}
function add(root,tag,text='',run){
 const e=document.createElement(tag);e.textContent=text;root.append(e)
 if(run)e.onclick=run
 return e
}
export function subjectBar(root,d,change){
 const row=add(root,'label','学科 ');row.className='subjectBar'
 const select=add(row,'select');select.ariaLabel='教材学科'
 for(const k of Object.keys(fields))select.add(new Option(k,k))
 select.value=d.subject
 select.onchange=()=>{d.memo.subject=d.subject=select.value;d.save();change()}
}
export function picker(books,data,open,math){
 const dlg=add(document.body,'dialog');dlg.className='explorePicker'
 dlg.onclose=()=>dlg.remove()
 add(dlg,'button','关闭 ×',()=>dlg.close()).style.float='right'
 add(dlg,'h2','探索工作台')
 add(dlg,'p',books.length?'选一本教材，从上次阅读的位置继续。':'添加教材后，可在这里选择原文开展探索。')
 for(const b of books){
  const memo=data.reading?.[b.id],p=memo?.page||1
  const btn=add(dlg,'button',b.title,()=>{
   dlg.close()
   const n=b.nodes.find(x=>!x.hidden&&x.pages.includes(p))
   open(b,p,n)
  })
  add(btn,'small',(memo?.subject||b.subject||subjectOf(b.title))+' · P'+p+'　打开原文 →')
 }
 add(dlg,'button','自由数学实验室 ↗',()=>{dlg.close();math()})
 dlg.showModal()
}
export function explore(card,n,d,p,text){
 const root=add(card,'section');root.className='xStudy'
 const subject=d.subject,topic=n.name
 const saved=(d.memo.explorations??={})[JSON.stringify([p,n.k])]??={}
 const passages=(text||n.quote||'').split(/\n+|(?<=[。！？])|(?<=[.!?])\s+/).map(t=>t.trim()).filter(t=>t.length>5&&!t.startsWith('#'))
 const focus=n.kind==='课本摘录'&&n.quote&&text.includes(n.quote)?n.quote:passages.find(t=>t.includes(topic)&&t.length>topic.length+8)||passages.find(t=>!(/^(Unit |Chapter |第.{1,6}[课章节])/i.test(t)))||passages[0]||n.quote||topic
 const tabs=add(root,'div'),panel=add(root,'div')
 tabs.className='xTabs'
 const titles=['理解','探索','自测','讲解']
 function field(key,label){
  add(panel,'strong',label)
  const area=add(panel,'textarea');area.placeholder='写下想法，自动保存在本页';area.maxLength=1500;area.value=saved[key]||''
  area.oninput=()=>{saved[key]=area.value;d.save()}
 }
 function render(i){
  panel.replaceChildren()
  Array.from(tabs.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  const note=t=>add(panel,'p',t)
  const quote=t=>add(panel,'blockquote',t)
  const prompt=prompts[subject]||'举一个具体例子。哪些特征决定它属于这个概念？'
  if(i===0){
   add(panel,'small',subject+' · P'+p+' · 原文线索')
   quote(focus.slice(0,420))
   note(prompt)
   field('first','你已经知道什么？还有什么不明白？')
  }else if(i===1){
   if(subject==='历史'&&/(?<![\d前])\d{3,4}年/.test(text)){
    add(panel,'strong','事件时间轴 · 点年份看原文')
    const rail=add(panel,'div');rail.className='xYears'
    const detail=quote('')
    for(const m of [...text.matchAll(/(?<![\d前])(\d{3,4})年([^。；\n]{0,85})/g)].sort((a,b)=>a[1]-b[1]).slice(0,16)){
     add(rail,'button',m[1],()=>detail.textContent=m[0])
    }
    rail.firstChild?.click()
   }else if(subject==='物理'&&/电压|电流|电阻|欧姆定律/.test(topic)){
    add(panel,'strong','理想定值电阻 · I = U / R')
    const out=quote('')
    const vars=[['电压 V',6,12],['电阻 Ω',3,10]].map(([label,v,max],j)=>{
     const l=add(panel,'label',label),r=add(l,'input');r.type='range';r.min=j;r.max=max;r.value=v;r.oninput=update;return r
    })
    function update(){const [u,r]=vars.map(x=>+x.value);out.textContent=u+' V ÷ '+r+' Ω = '+ +(u/r).toFixed(3)+' A'}
    update();note('固定电阻，电压加倍，电流会怎样？')
   }else if(subject==='生物'&&topic==='光合作用'){
    add(panel,'strong','叶片模型 · 逐个改变条件')
    const result=quote('')
    const inputs=['有光','有水','有二氧化碳'].map(t=>{
     const l=add(panel,'label',t),b=add(l,'input');b.type='checkbox';b.checked=true;b.onchange=check;return b
    })
    function check(){result.textContent=inputs.every(b=>b.checked)?'水 + 二氧化碳 → 有机物 + 氧气':'缺少必要条件，无法持续进行'}
    check();note('假设叶绿体正常、温度适宜。这个模型只看必要条件，不预测速率。')
   }else{
    add(panel,'strong','对照阅读 · 选两段材料')
    const options=[...new Set([focus,...passages])].slice(0,35)
    for(const j of [0,1]){
     const sel=add(panel,'select');sel.ariaLabel='材料'+(j+1)
     options.forEach((t,k)=>sel.add(new Option((k+1)+' · '+t.slice(0,20),t)))
     const output=quote(options[j]||options[0]);sel.selectedIndex=options[j]?j:0
     sel.onchange=()=>output.textContent=sel.value
     if(options.length===1){note('本页只有一条材料。试着自己补一个对比例子。');break}
    }
   }
   field('compare',prompt)
  }else if(i===2){
   const gap=focus.includes(topic)&&focus!==topic
   quote(gap?focus.replaceAll(topic,'＿＿＿'):'暂时移开视线，回忆一条原文中的信息。')
   field('test',gap?'填入关键词，解释你判断的依据。':'用自己的话复述。')
   const reveal=add(panel,'details');add(reveal,'summary','展开原文，自行核对');add(reveal,'blockquote',focus)
  }else{
   field('teach','假如同桌没读过这页，你会怎样讲？')
   note('对照原文检查。哪一句有证据？哪一句是自己的推测？')
   field('apply','换一个情境，试着用刚才的发现。')
   add(panel,'button','查看知识主页',()=>d.home(n,p))
  }
  if(i<3)add(panel,'button','下一步 · '+titles[i+1]+' →',()=>render(i+1)).className='primary'
 }
 titles.forEach((t,j)=>add(tabs,'button',t,()=>render(j)))
 render(0)
}
