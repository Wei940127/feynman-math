function imageOf(url){
 const im=new Image()
 im.src=url
 return im.decode().then(()=>im)
}
export async function pad(memo,page,save,source,title='本页演算',key='page'){
 const pages=(memo.pads??={})[page]??=[]
 let entry=pages.find(e=>e.key===key)
 if(!entry){entry={key,title,ops:[],grid:'方格'};pages.push(entry)}
 const dialog=document.createElement('dialog')
 dialog.className='scratch'
 dialog.innerHTML='<div class="padTop"><strong>草稿纸 · P'+page+'</strong><button>返回 ×</button></div><div class="padTop"><select aria-label="本页草稿"></select><button>＋ 新题</button><select aria-label="纸张"><option>方格</option><option>空白</option><option>坐标</option></select></div><div class="penTools"></div><canvas width="1000" height="1100" aria-label="手写草稿"></canvas><div class="padTop"><input placeholder="写算式或文字，如 x² + 2x" maxlength="48"><button>插入</button><button>存为笔记</button></div><small role="status"></small>'
 document.body.append(dialog)
 const $=s=>dialog.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),status=$('small')
 const [picker,grid]=dialog.querySelectorAll('select')
 const [close,create,insert,note]=dialog.querySelectorAll('button')
 const images=new Map()
 let tool='笔',draft,redo=[],serial=0
 function render(){
  ctx.clearRect(0,0,1000,1100)
  for(const op of [...entry.ops,draft].filter(Boolean)){
   ctx.save()
   if(op.img){
    const img=images.get(op.img)
    if(img)ctx.drawImage(img,op.x,op.y,op.w,op.h)
   }else if(op.text){
    ctx.fillStyle='#154a42';ctx.font='32px sans-serif';ctx.fillText(op.text,op.x,op.y,920)
   }else{
    const [a,...rest]=op.points,b=rest.at(-1)||a
    ctx.lineCap=ctx.lineJoin='round'
    ctx.strokeStyle=op.tool==='红笔'?'#cc4728':'#154a42'
    ctx.lineWidth=op.tool==='橡皮'?36:4
    if(op.tool==='橡皮')ctx.globalCompositeOperation='destination-out'
    ctx.beginPath();ctx.moveTo(...a)
    if(['直线','箭头'].includes(op.tool)){
     ctx.lineTo(...b)
     if(op.tool==='箭头'){
      const t=Math.atan2(b[1]-a[1],b[0]-a[0])
      for(const angle of [t+.5,t-.5]){ctx.moveTo(...b);ctx.lineTo(b[0]-22*Math.cos(angle),b[1]-22*Math.sin(angle))}
     }
    }else for(const pt of rest)ctx.lineTo(...pt)
    ctx.stroke()
   }
   ctx.restore()
  }
 }
 function update(){entry.time=Date.now();save();render()}
 function commit(op){entry.ops.push(op);redo=[];update()}
 function button(label,run){
  const b=document.createElement('button');b.textContent=label;b.onclick=run;$('.penTools').append(b);return b
 }
 for(const name of ['笔','红笔','直线','箭头','橡皮']){
  const b=button(name,()=>{tool=name;for(const el of dialog.querySelectorAll('[aria-pressed]'))el.setAttribute('aria-pressed',el===b)})
  b.setAttribute('aria-pressed',tool===name)
 }
 button('撤销',()=>{if(entry.ops.length){redo.push(entry.ops.pop());update()}})
 button('重做',()=>{if(redo.length){entry.ops.push(redo.pop());update()}})
 const point=e=>{
  const rect=canvas.getBoundingClientRect()
  return [Math.round((e.clientX-rect.left)*1000/rect.width),Math.round((e.clientY-rect.top)*1100/rect.height)]
 }
 canvas.onpointerdown=e=>{if(e.isPrimary){canvas.setPointerCapture(e.pointerId);draft={tool,points:[point(e)]}}}
 canvas.onpointermove=e=>{if(draft&&e.isPrimary){draft.points.push(point(e));render()}}
 canvas.onpointerup=e=>{if(draft&&e.isPrimary){const op=draft;draft=null;op.points.push(point(e));commit(op)}}
 canvas.onpointercancel=()=>{draft=null;render()}
 grid.onchange=()=>{entry.grid=canvas.dataset.grid=grid.value;update()}
 insert.onclick=()=>{
  const text=$('input').value.trim()
  if(!text)return $('input').focus()
  const y=Math.max(10,...entry.ops.map(o=>o.img?o.y+o.h:o.y||0))+48
  commit({text,x:36,y:Math.min(y,1080)});$('input').value=''
 }
 async function load(){
  const id=++serial
  picker.replaceChildren(...pages.map((e,i)=>new Option(e.title,String(i))))
  picker.value=String(pages.indexOf(entry));grid.value=canvas.dataset.grid=entry.grid
  redo=[];draft=null;status.textContent='自动保存在本机 · 每道题可单独演算'
  render()
  for(const op of entry.ops)if(op.img&&/^data:image\/(webp|png);base64,/.test(op.img)&&!images.has(op.img)){
   try{images.set(op.img,await imageOf(op.img))}catch{status.textContent='配图无法显示'}
   if(id!==serial)return
   render()
  }
 }
 picker.onchange=()=>{entry=pages[picker.selectedIndex];load()}
 create.onclick=()=>{entry={key:crypto.randomUUID(),title:'第 '+(pages.length+1)+' 题',grid:grid.value,ops:[]};pages.push(entry);load();update()}
 close.onclick=()=>dialog.close()
 dialog.onclose=()=>{save();dialog.remove()}
 note.onclick=()=>{
  if(!entry.ops.length){status.textContent='先写下你的想法。';return}
  entry.note={url:canvas.toDataURL('image/webp',.9),grid:entry.grid,time:Date.now()}
  update();status.textContent='已收录到学习笔记 · 再次保存会更新这张笔记'
 }
 dialog.showModal()
 await load()
 if(source){
  const svg=source.tagName.toLowerCase()==='svg'
  const url=svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(source)):source.toDataURL('image/webp',.9)
  try{
   const target=entry
   const image=await imageOf(url)
   if(!dialog.open||target!==entry)return
   const w=Math.min(920,420*image.width/image.height),h=w*image.height/image.width
   const temp=document.createElement('canvas');temp.width=w;temp.height=h
   temp.getContext('2d').drawImage(image,0,0,w,h)
   const img=temp.toDataURL('image/webp',.9)
   images.set(img,temp)
   if(!entry.ops.some(op=>op.img===img))commit({img,x:40,y:20,w,h})
  }catch{status.textContent='配图载入失败，仍可手写。'}
 }
}
export function listPads(host,books,data,save){
 for(const b of books){
  const memo=data.reading?.[b.id]
  for(const [p,entries] of Object.entries(memo?.pads||{}))for(const e of entries)if(e.note){
   const row=document.createElement('details')
   row.className='padNote'
   row.innerHTML='<summary></summary><img alt="手写笔记"><button>继续演算</button>'
   row.firstChild.textContent=b.title+' · P'+p+' · '+e.title
   const img=row.querySelector('img')
   img.dataset.grid=e.note.grid
   if(/^data:image\/(webp|png);base64,/.test(e.note.url))img.src=e.note.url
   row.lastChild.onclick=()=>pad(memo,+p,save,null,e.title,e.key)
   host.prepend(row)
  }
 }
}
