import {coefficients} from './formula.js'
import {matchLab} from './labs.js?explore=1'
export function formulaLab(value='',title=''){
 const poly=coefficients(value)
 if(poly&&poly[0]&&poly[1])return matchLab('二次函数')
 const s=value.replace(/\s/g,'').replaceAll('−','-').replaceAll('＝','=').replaceAll('²','^2')
 const f=s.match(/^y=([+-]?\d*)x(\^2)?([+-]\d+)?$/i)
 if(!f)return matchLab(title)||matchLab(value.slice(0,70))
 const k=Number(f[1]==='-'?-1:f[1]==='+'||!f[1]?1:f[1]),b=Number(f[3]||0)
 if(Math.abs(k)>20||Math.abs(b)>20)return matchLab(title)
 const lab=[...matchLab(f[2]?'二次函数':'一次函数')]
 const params=f[2]?[k,0,b]:[k,b]
 lab[7]=lab[7].map(([t,min,max,x],i)=>[t,Math.min(min,params[i]??x),Math.max(max,params[i]??x),params[i]??x])
 return lab
}
function extract({items,view},[x,y,w,h]){
 let result=''
 for(const item of items){
  const [a,b]=view.convertToViewportPoint(item.transform[4],item.transform[5])
  const mid=(b-item.height*view.scale*.4)/view.height
  if(mid<y||mid>y+h)continue
  for(let i=0;i<item.str.length;i++){
   const u=(a+(i+.5)*item.width*view.scale/item.str.length)/view.width
   if(u>=x&&u<=x+w)result+=item.str[i]
  }
  if(item.hasEOL&&result)result+='\n'
 }
 return result.trim().slice(0,800)
}
export function selectArea(layout,box,sheet,selected,terms){
 const dialog=document.getElementById('clipForm'),canvas=dialog.querySelector('canvas'),src=sheet.querySelector('canvas')
 const [x,y,w,h]=box
 canvas.width=w*src.width;canvas.height=h*src.height
 canvas.getContext('2d').drawImage(src,-x*src.width,-y*src.height)
 const name=dialog.querySelector('#clipName'),text=dialog.querySelector('textarea')
 text.value=extract(layout,box)
 const found=terms.filter(t=>text.value.includes(t.name)).sort((a,b)=>b.name.length-a.name.length)[0]
 name.value=found?.name||formulaLab(text.value)?.[0]||selected||text.value.slice(0,24)
 name.pattern='.*\\S.*'
 dialog.returnValue='cancel';dialog.showModal();name.focus();name.select()
 return new Promise(resolve=>{
  dialog.onclose=()=>resolve(dialog.returnValue==='cancel'||!name.value.trim()?null:{name:name.value.trim(),text:text.value.trim(),intent:dialog.returnValue})
 })
}
