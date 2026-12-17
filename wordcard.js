function add(root,tag,text='',run){
 const el=document.createElement(tag);root.append(el);el.textContent=text
 if(run)el.onclick=run
 return el
}
export function wordCard(card,n,d,p,all,choose){
 const root=add(card,'section');root.className='xStudy'
 const words=all.filter(x=>x.entries),i=words.findIndex(x=>x.k===n.k)
 const saved=(d.memo.explorations??={})[JSON.stringify([p,n.k])]??={}
 const term=n.name===n.name.toUpperCase()?n.name.toLowerCase():n.name
 add(root,'small','词表 '+(i+1)+' / '+words.length+'　·　第 '+p+' 页')
 add(root,'h2',term)
 for(const r of n.entries.filter(r=>r.p===p)){
  add(root,'p',[r.sound,r.tag,r.meaning].filter(Boolean).join('　')||'原表仅列词形，未提供释义。')
  if(r.example)add(root,'blockquote',r.example)
 }
 const play=(msg)=>{
  const synth=window.speechSynthesis
  const voice=synth?.getVoices().find(x=>x.localService&&/^en[-_]/i.test(x.lang))
  if(!voice){msg.textContent='未找到本机英语语音。可以先看词，再练拼写。';return}
  synth.cancel()
  const utterance=new SpeechSynthesisUtterance(term)
  utterance.lang=voice.lang;utterance.voice=voice;utterance.rate=.85
  utterance.onerror=()=>msg.textContent='发音不可用，请检查系统语音。'
  synth.speak(utterance)
 }
 window.speechSynthesis?.getVoices()
 add(root,'button','听发音',()=>play(msg))
 add(root,'button','遮词练拼写',()=>{
  const dlg=add(document.body,'dialog');dlg.className='explorePicker'
  dlg.onclose=()=>dlg.remove()
  add(dlg,'button','关闭 ×',()=>dlg.close()).style.float='right'
  add(dlg,'h2','凭记忆拼写')
  add(dlg,'button','再听一遍',()=>play(feedback))
  const answer=add(dlg,'input');answer.placeholder='输入单词，按回车核对';answer.autocomplete='off';answer.spellcheck=false;answer.lang='en';answer.style.width='100%'
  const feedback=add(dlg,'p');feedback.role='status'
  const check=()=>{feedback.textContent=answer.value.trim().toLowerCase()===term.toLowerCase()?'拼写正确！': '再试一次，注意字母顺序。'}
  add(dlg,'button','核对拼写',check)
  add(dlg,'button','查看答案',()=>feedback.textContent=term)
  answer.onkeydown=e=>{if(e.key==='Enter')check()}
  dlg.style.background='#fff';dlg.style.boxShadow='0 0 0 100vmax #f8f9f5';dlg.showModal();answer.focus()

 })
 const msg=add(root,'small');msg.role='status'
 add(root,'strong','我的释义或例句')
 const note=add(root,'textarea');note.placeholder='用自己的话记下词义或造句';note.value=saved.first||''
 note.oninput=()=>{saved.first=note.value;d.save()}
 const nav=add(root,'div')
 for(const [delta,title] of [[-1,'上一词'],[1,'下一词 →']]){
  const target=words[i+delta]
  const b=add(nav,'button',title,()=>choose(target));b.disabled=!target
  if(delta===1)b.className='primary'
 }
}