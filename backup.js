import {read,store,temporary} from './shelf.js?words=1'
import {unitSnapshot} from './course.js?next=1'

const signature='ZHIYE01\n'
const enc=new TextEncoder()
const hash=async bytes=>new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
const identity=async file=>Array.from(await hash(await file.arrayBuffer())).join('-')
const check=ok=>{if(!ok)throw Error('备份损坏、格式不受支持或文件不完整。')}
export function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const pick=(obj,fn)=>Object.fromEntries(Object.entries(obj||{}).filter(([k,v])=>fn(k,v)))
export async function pack(books,state,notes,single,progress){
 const chosen=single?books.filter(b=>b.id===single):books
 const data=structuredClone(state)
 if(single){
  const keys=new Set(chosen.flatMap(b=>b.nodes.map(n=>n.k)))
  const linked=([a,b])=>keys.has(a)&&keys.has(b)
  data.reading=pick(data.reading,k=>k===single)
  data.progress=pick(data.progress,k=>keys.has(k))
  data.practice=pick(data.practice,k=>keys.has(k))
  data.aliases=data.aliases.filter(linked);data.links=data.links.filter(linked)
  data.lastBook=single;delete data.sandbox
 }
 const files=[],sizes=[]
 for(const b of chosen){
  progress('检查教材 '+(files.length+1)+' / '+chosen.length)
  const file=await read('sources',b.id)
  if(!file||await identity(file)!==b.id)throw Error('找不到完整原件，请重新导入《'+b.title+'》。')
  files.push(file);sizes.push(file.size)
 }
 const meta=enc.encode(JSON.stringify({version:1,time:Date.now(),single:!!single,books:chosen,data,sizes,
  notes:notes.filter(n=>!single||n.key.startsWith('zhiye:1:'+single+':')),unit:single?null:unitSnapshot()}))
 if(meta.length>64*1024*1024)throw Error('学习记录过大，请先按单本备份。')
 const length=new Uint8Array(4);new DataView(length.buffer).setUint32(0,meta.length)
 return new Blob([signature,length,await hash(meta),meta,...files],{type:'application/octet-stream'})
}
export async function unpack(file,progress){
 const head=await file.slice(0,44).arrayBuffer()
 check(head.byteLength===44&&new TextDecoder().decode(head.slice(0,8))===signature)
 const length=new DataView(head).getUint32(8)
 check(length>0&&length<=64*1024*1024&&44+length<=file.size)
 const meta=await file.slice(44,44+length).arrayBuffer()
 check((await hash(meta)).every((v,i)=>v===new Uint8Array(head)[i+12]))
 const pkg=JSON.parse(new TextDecoder().decode(meta),(k,v)=>{
  check(!['__proto__','prototype','constructor'].includes(k));return v
 })
 const {books,sizes,data,notes,unit}=pkg
 check(pkg.version===1&&Array.isArray(books)&&books.length===sizes.length&&Array.isArray(notes)&&Array.isArray(data.aliases)&&Array.isArray(data.links)&&data.progress)
 check(!unit||Array.isArray(unit.items)&&unit.items.length===6)
 check(notes.every(n=>/^zhiye:1:(?:\d+-){31}\d+:\d+$/.test(n.key)&&Array.isArray(n.answers)))
 let offset=44+length
 for(const memo of Object.values(data.reading||{})){
  check(Array.isArray(memo.clips))
  for(const key of [...Object.keys(memo.experiments||{}),...Object.keys(memo.journeys||{})]){
   const id=JSON.parse(key);check(Array.isArray(id)&&typeof id[0]==='string'&&Number.isInteger(id[1]))
  }
 }
 const files=[]
 for(const [i,b] of books.entries()){
  progress('校验教材 '+(i+1)+' / '+books.length)
  check(Number.isSafeInteger(sizes[i])&&sizes[i]>0&&typeof b.title==='string'&&/\.(pdf|md|markdown|txt)$/i.test(b.title)&&Number.isInteger(b.count)&&b.count>0&&Array.isArray(b.nodes)&&Array.isArray(b.edges))
  check(b.nodes.every(n=>typeof n.k==='string'&&typeof n.name==='string'&&Array.isArray(n.pages)&&n.pages.every(Number.isInteger)&&Number.isInteger(n.p)&&n.p>=1&&n.p<=b.count))
  const f=new File([file.slice(offset,offset+sizes[i])],b.title,{type:/\.pdf$/i.test(b.title)?'application/pdf':'text/plain'})
  check(await identity(f)===b.id)
  files.push(f);offset+=sizes[i]
 }
 check(offset===file.size&&new Set(books.map(b=>b.id)).size===books.length)
 return {...pkg,files}
}
export async function restore(pkg,books,current,replace){
 if(temporary)throw Error('当前为临时存储模式，无法安全恢复。')
 const changes=[],ls=[],old=new Set(books.map(x=>x.id))
 const merge=(a,b)=>replace?{...a,...b}:{...b,...a}
 const state=merge(current,pkg.data)
 for(const name of ['reading','progress','practice'])state[name]=merge(current[name],pkg.data[name])
 for(const name of ['aliases','links']){
  const key=t=>name==='aliases'?t[0]:JSON.stringify(t)
  const a=current[name],b=pkg.data[name]
  state[name]=Array.from(new Map((replace?[...a,...b]:[...b,...a]).map(t=>[key(t),t])).values())
 }
 pkg.books.forEach((b,i)=>{
  if(replace||!old.has(b.id))changes.push(['books',b.id,b],['sources',b.id,pkg.files[i]])
 })
 changes.push(['data','state',state])
 for(const n of pkg.notes)ls.push([n.key,n])
 if(pkg.unit)ls.push(['zhiye-unit-1',pkg.unit])
 const undo=[]
 try{
  for(const [k,v] of ls){
   const previous=localStorage.getItem(k)
   if(previous!==null&&!replace)continue
   localStorage.setItem(k,JSON.stringify(v));undo.push([k,previous])
  }
  await store(changes,true)
 }catch{
  for(const [key,val] of undo.reverse())val===null?localStorage.removeItem(key):localStorage.setItem(key,val)
  throw Error('恢复失败，已中止写入。请检查存储空间和浏览器权限。')
 }
}
export function backupPanel(books,data,notes){
 const dialog=document.createElement('dialog');dialog.className='vault'
 dialog.innerHTML='<form method="dialog"><button style="float:right">关闭 ×</button></form><h2>备份与迁移</h2><p>包含原教材、页内批注、知识地图、讲解和实验记录。备份没有加密，请妥善保管。</p><select aria-label="备份范围"><option value="">完整书桌 · 含有理数课程</option></select><button class="primary" id="pack">下载备份</button><small>单本备份包含相关的跨书知识点学习记录。反馈草稿和未保存的对话不包含在内。</small><hr><h3>从备份恢复</h3><p>仅打开自己创建或信任的文件。请关闭其他知页标签页。校验通过后再确认写入。</p><input type="file" accept=".zhiye" id="unpack"><p role="status"></p><div id="confirmRestore"></div>'
 const $=s=>dialog.querySelector(s),progress=t=>$('[role=status]').textContent=t
 document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal()
 for(const b of books)$('select').add(new Option(b.title,b.id))
 let busy=false
 const run=async action=>{
  if(busy)return
  busy=true;for(const b of dialog.querySelectorAll('button,input,select'))b.disabled=true
  try{await action()}catch(e){progress(e.message)}
  finally{busy=false;for(const b of dialog.querySelectorAll('button,input,select'))b.disabled=false}
 }
 dialog.oncancel=e=>{if(busy)e.preventDefault()}
 $('#pack').onclick=()=>run(async()=>{
  const single=$('select').value
  const file=await pack(books,data,notes(),single,progress)
  download(file,'知页-'+(single?'单本':'完整书桌')+'-'+Date.now()+'.zhiye')
  progress('已请求下载，请确认文件已保存。')
  if(!single)try{localStorage.setItem('zhiye:lastBackup',String(Date.now()))}catch{}
 })
 $('#unpack').onchange=e=>run(async()=>{
  const target=$('#confirmRestore');target.replaceChildren()
  const file=e.target.files[0];if(!file)return
  const pkg=await unpack(file,progress)
  const duplicates=pkg.books.filter(b=>books.some(a=>a.id===b.id)).length
  progress(new Date(pkg.time).toLocaleString('zh-CN')+' · '+pkg.books.length+' 本教材，'+duplicates+' 本已存在，'+pkg.notes.length+' 条阅读笔记。')
  target.innerHTML='<label><input type="checkbox"> 同名记录冲突时使用备份版本（默认保留本机记录）</label><button class="primary" id="applyRestore">确认恢复并刷新</button>'
  $('#applyRestore').onclick=()=>run(async()=>{
   const replace=target.querySelector('input').checked
   if(replace&&!confirm('将用备份替换相同教材和知识点的本机记录。确定继续？'))return
   await restore(pkg,books,data,replace);location.reload()
  })
 })
}
