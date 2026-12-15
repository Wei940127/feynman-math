import {analyze} from './extract.js'
const db=new Promise((resolve,reject)=>{
 const r=indexedDB.open('zhiye-atlas',1)
 r.onupgradeneeded=()=>{for(const k of ['sources','books','data'])r.result.createObjectStore(k)}
 r.onsuccess=()=>resolve(r.result)
 r.onerror=()=>reject(r.error)
})
export async function read(store,key){
 const conn=await db
 return new Promise((resolve,reject)=>{
  const o=conn.transaction(store).objectStore(store)
  const r=key===undefined?o.getAll():o.get(key)
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
}
export async function store(entries){
 const conn=await db
 return new Promise((resolve,reject)=>{
  const tx=conn.transaction([...new Set(entries.map(x=>x[0]))],'readwrite')
  for(const [table,key,val] of entries){
   const t=tx.objectStore(table)
   if(val===undefined)t.delete(key);else t.put(val,key)
  }
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
 })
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
 if(old&&!ocr)return old
 const pages=[],empty=[],errors=[],recognized=[]
 let w
 try{
  for(let n=1;n<=b.count;n++){
   if(cancelled())throw Error('取消')
   let t=b.pages?.[n-1]||''
   if(b.pdf){
    try{
     const pg=await b.pdf.getPage(n)
     t=(await pg.getTextContent()).items.map(x=>x.str+(x.hasEOL?'\n':'')).join('')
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
 const info={id:b.id,title:b.title,count:b.count,date:Date.now(),empty,errors,recognized,...analyze(pages,b.id)}
 if(old)for(const node of old.nodes.filter(x=>x.manual))if(!info.nodes.some(x=>x.k===node.k))info.nodes.push(node)
 await store([['books',b.id,info],['sources',b.id,file]])
 return info
}
