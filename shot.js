import {read} from './shelf.js?explore=1'
const norm=t=>t.normalize('NFKC').replace(/\s/g,'')
export const isPdf=r=>/\.pdf$/i.test(r.b.title)
const cache=new Map()
function cropBounds(canvas,box){
 const h=canvas.height,w=canvas.width
 if(!box)return [0,h]
 const g=canvas.getContext('2d')
 // Snap each cut to a pale horizontal gap. Preserve full width for formulas and diagrams.
 function gap(pos,dir){
  const limit=Math.round(h*.09)
  const a=Math.max(0,Math.min(h-1,Math.round(pos)))
  const start=dir>0?a:Math.max(0,a-limit)
  const end=dir>0?Math.min(h,a+limit):a+1
  const pixels=g.getImageData(0,start,w,end-start).data
  let blank=0
  for(let y=a;y>=start&&y<end;y+=dir){
   let ink=0
   for(let j=Math.floor(w*.05);j<w*.95;j+=2){
    const k=((y-start)*w+j)*4
    if(pixels[k]+pixels[k+1]+pixels[k+2]<660)ink++
   }
   blank=ink<3?blank+1:0
   if(blank>=10)return y-dir*5
  }
  return dir>0?h:0
 }
 return [gap(box.y-h*.105,-1),gap(box.y+h*.205,1)]
}
async function renderSource(r,parse){
 const file=await read('sources',r.b.id)
 if(!file)throw Error('原件不可用')
 const {pdf}=await parse(file,r.b.id)
 try{
  const page=await pdf.getPage(r.p)
  const base=page.getViewport({scale:1})
  const view=page.getViewport({scale:Math.min(1750/base.width,2750/base.height)})
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height)
  const g=canvas.getContext('2d',{willReadFrequently:true})
  await page.render({canvasContext:g,viewport:view}).promise
  const content=await page.getTextContent().catch(()=>({items:[]}))
  let text='',best=null
  const runs=[]
  for(const item of content.items){
   if(!item.str)continue
   const word=norm(item.str)
   if(!word)continue
   runs.push({at:text.length,item})
   text+=word
  }
  const term=norm(r.name)
  for(let pos=term?text.indexOf(term):-1;pos>=0;pos=text.indexOf(term,pos+term.length)){
   let ix=runs.length-1
   while(ix>0&&runs[ix].at>pos)ix--
   const {item}=runs[ix]
   const [,y]=view.convertToViewportPoint(item.transform[4],item.transform[5])
   const height=Math.max(12,item.height*view.scale)
   const score=height*(y<.07*canvas.height||y>.95*canvas.height ? .2 : 1)+(/称为|叫作|定义|一般地/.test(text.slice(Math.max(0,pos-20),pos+20))?18:0)
   if(!best||score>best.score)best={y,score}
  }
  const [top,bottom]=cropBounds(canvas,best)
  const preface=/亲爱的同学|写给同学|致同学|致读者|前言|编者的话/.test(text.slice(0,110))
  return {canvas,top,bottom,preface,located:!!best}
 }finally{await pdf.destroy()}
}
export function mountShot(host,r,parse,expanded=false){
 const detail=document.createElement('details')
 detail.className='sourceShot'
 detail.innerHTML='<summary>教材原图 · PDF 第 '+Number(r.p)+' 页</summary><div class="shotBox" aria-live="polite">正在读取本机教材…</div>'
 host.replaceChildren(detail)
 const box=detail.querySelector('.shotBox')
 let loaded=false
 async function load(){
  if(loaded||!detail.open)return
  loaded=true
  try{
   const key=JSON.stringify([r.b.id,r.p,r.name])
   const result=cache.get(key)||await renderSource(r,parse)
   if(!host.isConnected)return
   cache.clear();cache.set(key,result)
   const {canvas,top,bottom,preface,located}=result
   let full=!located
   box.innerHTML='<div class="shotCaption"></div><button class="shotThumb" type="button" aria-label="放大教材截图"><canvas></canvas></button><div class="shotTools"><button type="button"></button><button type="button">放大查看 ↗</button></div>'
   const thumb=box.querySelector('canvas')
   const [expand,toggle,zoom]=box.querySelectorAll('button')
   function paint(){
    const y=full?0:top
    thumb.width=canvas.width;thumb.height=full?canvas.height:bottom-top
    thumb.getContext('2d').drawImage(canvas,0,-y)
    toggle.hidden=!located||bottom-top===canvas.height
    toggle.textContent=full?'返回片段':'查看整页'
    box.querySelector('.shotCaption').textContent=(preface?'前言提及 · ':'')+(!located?'未定位到文字，显示整页':full?'原页':'原页截取')+' · '+r.name
   }
   toggle.onclick=()=>{full=!full;paint()}
   expand.onclick=zoom.onclick=()=>{
    const dialog=document.createElement('dialog')
    dialog.className='shotDialog'
    dialog.innerHTML='<div><strong>PDF 第 '+Number(r.p)+' 页</strong><button type="button">按原尺寸</button><button type="button">关闭 ×</button></div><section><canvas></canvas></section>'
    const c=dialog.querySelector('canvas')
    c.width=thumb.width;c.height=thumb.height
    c.getContext('2d').drawImage(thumb,0,0)
    const [size,close]=dialog.querySelectorAll('button')
    size.onclick=()=>{size.textContent=c.classList.toggle('native')?'适应宽度':'按原尺寸'}
    close.onclick=()=>dialog.close()
    dialog.onclose=()=>dialog.remove()
    document.body.append(dialog);dialog.showModal()
   }
   paint()
  }catch(err){
   loaded=false
   box.textContent='原页暂时无法显示，请收起再展开重试，或打开教材原文。'
   console.warn(err)
  }
 }
 detail.ontoggle=load;detail.open=expanded
}
