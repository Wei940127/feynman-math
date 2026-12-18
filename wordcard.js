import {schedule,state,parts} from './recall.js'
let dictionary
function load(){
 return dictionary??=fetch('./lexicon.json',{cache:'force-cache'}).then(r=>{
  if(!r.ok)throw Error()
  return r.json()
 }).catch(()=>{dictionary=null;return null})
}
function add(root,tag,text='',run){
 const el=document.createElement(tag);root.append(el);el.textContent=text
 if(run)el.onclick=run
 return el
}
function popup(title){
 const dlg=add(document.body,'dialog');dlg.className='explorePicker wordsDialog'
 dlg.onclose=()=>dlg.remove()
 add(dlg,'button','关闭 ×',()=>dlg.close()).style.float='right'
 add(dlg,'h2',title)
 dlg.showModal()
 return dlg
}
const term=n=>n.name===n.name.toUpperCase()?n.name.toLowerCase():n.name
const key=n=>n.name.toLowerCase()
function speak(n,output){
 const synth=window.speechSynthesis
 const voice=synth?.getVoices().find(x=>x.localService&&/^en[-_]/i.test(x.lang))
 if(!voice){output.textContent='本机没有可用的英语语音。请用释义提示或凭记忆拼写。';return}
 synth.cancel()
 const audio=new SpeechSynthesisUtterance(term(n))
 audio.lang=voice.lang;audio.voice=voice;audio.rate=.85
 audio.onerror=()=>output.textContent='语音不可用，请用释义提示。'
 synth.speak(audio)
}
const date=x=>new Date(x).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
function quiz(list,d,listen,done){
 const dlg=popup(list.length>1?'到期复习':listen?'听写练习':'凭记忆拼写')
 dlg.classList.add('coverWords')
 dlg.addEventListener('close',()=>{window.speechSynthesis?.cancel();done()})
 const body=add(dlg,'section')
 let i=0,correct=0
 function draw(){
  body.replaceChildren()
  const n=list[i]
  if(!n){
   add(body,'strong','完成 '+list.length+' 词 · 独立拼对 '+correct+' 词')
   add(body,'p','错词和看过答案的词将在 10 分钟后重新出现。')
   add(body,'button','完成',()=>dlg.close());return
  }
  add(body,'small',(i+1)+' / '+list.length+'　首次核对计入复习')
  const audio=add(body,'p')
  add(body,'button','再听一遍',()=>speak(n,audio))
  const clue=add(body,'p')
  add(body,'button','释义提示',async()=>{
   const dict=await load()
   clue.textContent=(n.entries[0].meaning||dict?.[key(n)]?.[1]||'暂无释义').replaceAll(new RegExp(key(n).replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&'),'gi'),'____')
  })
  const answer=add(body,'input');answer.placeholder='输入单词，按回车核对';answer.autocomplete='off';answer.spellcheck=false;answer.lang='en'
  const feedback=add(body,'p');feedback.role='status'
  let marked=false
  function submit(reveal=false){
   if(!reveal&&!answer.value.trim()){feedback.textContent='请先输入拼写。';return}
   const pass=!reveal&&answer.value.trim().toLowerCase()===key(n)
   const log=d.memo.recall??={}
   if(!marked){
    log[n.k]=schedule(log[n.k],pass);d.save();marked=true
    if(pass)correct++
    if(list.length>1)add(body,'button',i===list.length-1?'查看结果':'下一题 →',()=>{i++;draw()}).className='primary'
   }
   feedback.textContent=(reveal?'答案 · '+term(n):pass?'拼写正确！':'拼写不符，请再试。')+'　下次复习 '+date(log[n.k].due)
  }
  add(body,'button','核对拼写',()=>submit()).className='primary'
  add(body,'button','查看答案',()=>submit(true))
  answer.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)submit()}
  answer.focus()
  if(listen)speak(n,audio)
 }
 draw()
}
export function wordTools(top,d,all,choose){
 const words=all.filter(x=>x.entries)
 const bar=add(top,'div');bar.className='wordTools'
 const record=n=>d.memo.recall?.[n.k]
 const due=()=>words.filter(n=>state(record(n))==='到期').sort((a,b)=>record(a).due-record(b).due)
 const refresh=()=>{review.textContent='到期复习 · '+due().length}
 const review=add(bar,'button','',()=>{
  const batch=due().slice(0,20)
  if(batch.length)quiz(batch,d,true,refresh)
  else map()
 })
 add(bar,'button','词汇地图',map)
 refresh()
 const timer=setInterval(()=>bar.isConnected?refresh():clearInterval(timer),30000)
 d.refreshWords=refresh
 window.speechSynthesis?.getVoices()
 load().then(dict=>{d.lexicon=dict})
 function map(){
  const dlg=popup('我的词汇地图')
  dlg.classList.add('vocabMap')
  const total=words.filter(n=>record(n)).length
  add(dlg,'p','本书已练 '+total+' / '+words.length+' 词 · 连续三轮按期拼对记为已巩固')
  const progress=add(dlg,'progress');progress.max=words.length||1;progress.value=total
  const filters=add(dlg,'div');filters.className='wordFilters'
  const grid=add(dlg,'div');grid.className='wordGrid'
  const stages=['全部','未练','学习中','待重练','到期','已巩固']
  function show(stage){
   for(const b of filters.children)b.setAttribute('aria-pressed',b.dataset.stage===stage)
   grid.replaceChildren()
   for(const n of words){
    const status=state(record(n))
    if(stage!=='全部'&&status!==stage)continue
    const btn=add(grid,'button',term(n),()=>{dlg.close();choose(n)})
    btn.dataset.state=status
    add(btn,'small',status+' · P'+n.p)
   }
   if(!grid.children.length)add(grid,'p',stage==='到期'?'还没有到期词。选择未练词开始吧。':'这个分组暂无单词。')
   grid.scrollTop=0
  }
  for(const s of stages){
   const count=s==='全部'?words.length:words.filter(n=>state(record(n))===s).length
   add(filters,'button',s+' '+count,()=>show(s)).dataset.stage=s
  }
  show('全部')
 }
}
export function wordCard(card,n,d,p,all,choose){
 const root=add(card,'section');root.className='xStudy wordPanel'
 const words=all.filter(x=>x.entries),i=words.findIndex(x=>x.k===n.k)
 const saved=(d.memo.explorations??={})[JSON.stringify([p,n.k])]??={}
 const status=add(root,'small')
 function refresh(){
  const rec=d.memo.recall?.[n.k]
  status.textContent=(i+1)+' / '+words.length+'　'+state(rec)+(rec?' · 复习 '+date(rec.due):'')
  d.refreshWords?.()
 }
 refresh()
 const row=add(root,'div')
 const ipa=add(row,'span')
 add(row,'button','听发音',()=>speak(n,msg))
 const msg=add(root,'small');msg.role='status'
 const info=add(root,'div','正在读取本地词典…')
 const actions=add(root,'div');root.insertBefore(actions,info)
 add(actions,'button','听写',()=>quiz([n],d,true,refresh)).className='primary'
 add(actions,'button','遮词练拼写',()=>quiz([n],d,false,refresh))
 function render(dict){
  const word=key(n),[sound,meaning,example,custom]=dict&&Object.hasOwn(dict,word)?dict[word]:[]
  const sources=n.entries.filter(r=>r.p===p)
  ipa.textContent=sources.find(x=>x.sound)?.sound||sound||'暂无音标'
  info.replaceChildren()
  const original=sources.map(r=>[r.tag,r.meaning].filter(Boolean).join(' ')).filter(Boolean)
  if(original.length)add(info,'strong',original.join('；'))
  if(!original.length||!sources.some(x=>x.meaning))add(info,'strong',meaning||(dict?'词典暂无释义':'词典未载入，原文仍可用'))
  if(!dict)add(info,'button','重试加载',async()=>render(await load()))
  const tip=parts(word)
  if(tip)add(info,'p',tip)
  const sourceExample=sources.find(r=>r.example)?.example
  if(sourceExample||example){
   add(info,'blockquote',sourceExample||example)
   add(info,'small',sourceExample?'教材例句':custom?'补充例句 · 知页':'语境示例 · WordNet')
  }
  const link=add(info,'a','词典来源与许可 ↗');link.href='./dictionary-notices.txt';link.target='_blank'
 }
 load().then(render)
 const nav=add(root,'div')
 for(const [delta,title] of [[-1,'上一词'],[1,'下一词 →']]){
  const target=words[i+delta]
  const b=add(nav,'button',title,()=>choose(target));b.disabled=!target
 }
 add(root,'strong','我的释义或例句')
 const note=add(root,'textarea');note.placeholder='用自己的话记下词义或造句';note.value=saved.first||''
 note.oninput=()=>{saved.first=note.value;d.save()}
}