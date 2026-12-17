import {wordGrid} from './wordgrid.js'
import {vocabularyIndex} from './vocab.js'
import {analyze} from './extract.js?all=3'
import {editionMap} from './lu7.js'
const overlay={sources:new Map(),books:new Map(),data:new Map()}
export let temporary=false
const db=new Promise((resolve,reject)=>{
 const timeout=setTimeout(()=>reject(Error('书架连接超时')),5000)
 const r=indexedDB.open('zhiye-atlas',1)
 r.onupgradeneeded=()=>{for(const k of ['sources','books','data'])r.result.createObjectStore(k)}
 r.onsuccess=()=>{clearTimeout(timeout);resolve(r.result)}
 r.onerror=()=>reject(r.error)
}).catch(()=>{temporary=true;return null})
export async function read(store,key){
 if(key!==undefined&&overlay[store].has(key))return overlay[store].get(key)
 const conn=await db
 const result=conn?await new Promise((resolve,reject)=>{
  const o=conn.transaction(store).objectStore(store)
  const r=key===undefined?o.getAll():o.get(key)
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 }):undefined
 if(key!==undefined)return result
 const all=new Map((result||[]).map(v=>[v.id,v]))
 for(const [id,v] of overlay[store])v===undefined?all.delete(id):all.set(id,v)
 return [...all.values()]
}
export async function store(entries,strict=false){
 const conn=await db
 if(strict&&(!conn||temporary))throw Error('不可持久化')
 if(conn&&!temporary)try{
 await new Promise((resolve,reject)=>{
  const tx=conn.transaction([...new Set(entries.map(x=>x[0]))],'readwrite')
  const timer=setTimeout(()=>{try{tx.abort()}catch{}},30000)
  tx.oncomplete=()=>{clearTimeout(timer);resolve()}
  tx.onabort=()=>{clearTimeout(timer);reject(tx.error)}
  try{
  for(const [table,key,val] of entries){
   const t=tx.objectStore(table)
   if(val===undefined)t.delete(key);else t.put(val,key)
  }
  }catch(e){tx.abort();reject(e)}
 })
 return
 }catch(e){if(strict)throw e;console.warn('本地写入失败，改用临时模式',e);temporary=true}
 for(const [table,key,val] of entries)overlay[table].set(key,val)
}
async function worker(){
 const url=new URL('./vendor/',import.meta.url).href
 if(!window.Tesseract)await new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=url+'tesseract.min.js'
  script.onload=resolve;script.onerror=reject;document.head.append(script)
 })
 return window.Tesseract.createWorker('chi_sim',1,{workerPath:url+'worker.min.js',corePath:url+'tesseract-core-lstm.wasm.js',langPath:url,gzip:false,workerBlobURL:false})
}
export async function indexBook(b,file,report,cancelled,ocr=false){
 const old=await read('books',b.id)
 if(b.edition&&old?.edition!==b.edition){
  const info=editionMap(b)
  if(old){
   for(const node of old.nodes)if(!info.nodes.some(n=>n.k===node.k))info.nodes.push(node)
   info.edges.push(...old.edges)
  }
  await store([['books',b.id,info],['sources',b.id,file]])
  return info
 }
 if(old&&!ocr&&((old.subject&&old.outline&&old.wordScan)||old.edition))return old
 const wordPages=[],pages=[],empty=[],errors=[],recognized=[]
 let w
 try{
  for(let n=1;n<=b.count;n++){
   if(cancelled())throw Error('取消')
   let t=b.pages?.[n-1]||''
   if(b.pdf){
    try{
     const pg=await b.pdf.getPage(n)
     const items=(await pg.getTextContent()).items
     wordPages[n-1]=wordGrid(items)?.map(x=>x.word).join('\n')
     t=items.map(x=>x.str+(x.hasEOL?'\n':'')).join('')
     if(t.replace(/\s/g,'').length<12&&ocr){
      report(n,'识别扫描页')
      w??=await worker()
      const c=document.createElement('canvas')
      const v=pg.getViewport({scale:1}),view=pg.getViewport({scale:Math.min(1500/v.width,2100/v.height)})
      c.width=view.width;c.height=view.height
      await pg.render({canvasContext:c.getContext('2d'),viewport:view}).promise
      t=(await w.recognize(c)).data.text.replace(/ +/g,'')
      recognized.push(n)
     }
     pg.cleanup()
    }catch{errors.push(n)}
   }
   if(t.replace(/\s/g,'').length<12&&b.pdf)empty.push(n)
   pages.push(t)
   if(n%4===0||n===1||n===b.count){report(n,'提取知识点');await new Promise(r=>setTimeout(r,0))}
  }
 }finally{if(w)await w.terminate()}
 if(cancelled())throw Error('取消')
 if(old&&!ocr&&errors.length)throw Error("部分页面无法读取，已保留旧索引")
 const vocab=vocabularyIndex(pages.map((t,i)=>wordPages[i]||t),b.id,b.title)
 const info={id:b.id,title:b.title,count:b.count,date:Date.now(),empty,errors,recognized,wordScan:true,...(vocab||analyze(pages,b.id,b.title))}
 if(old)for(const node of old.nodes){
  const fresh=info.nodes.find(x=>x.k===node.k)
  if(!old.subject&&!vocab||node.manual||node.hidden||old.edition||node.kind?.includes('AI')){
   if(!fresh)info.nodes.push(node)
   else if(node.manual||node.hidden)Object.assign(fresh,node,{pages:[...new Set([...fresh.pages,...node.pages])]})
  }
 }
 await store([['books',b.id,info],['sources',b.id,file]])
 return info
}
