// Detect lists whose columns contain single Latin words on a regular baseline grid.
export function wordGrid(items){
 const cols=new Map()
 const visible=items.filter(x=>x.str.trim())
 for(const x of visible){
  const word=x.str.trim()
  if(!/^[a-zA-Z][a-zA-Z'’-]*$/.test(word))continue
  const left=Math.round(x.transform[4]/3)
  if(!cols.has(left))cols.set(left,[])
  cols.get(left).push(x)
 }
 const columns=[...cols].filter(([,v])=>v.length>=4).sort(([a],[b])=>a-b)
 const size=columns.reduce((n,[,v])=>n+v.length,0)
 if(size<5||size<visible.length*.7||visible.length-size>Math.max(4,size*.06))return
 const out=[]
 for(const [,column] of columns){
  column.sort((a,b)=>b.transform[5]-a.transform[5])
  const gaps=column.slice(1).map((x,i)=>column[i].transform[5]-x.transform[5]).sort((a,b)=>a-b)
  const step=gaps[Math.floor(gaps.length/2)]
  for(const [i,x] of column.entries()){
   const prev=column[i-1]
   if(prev?.hasEOL&&prev.str.trim().length>=8&&x.str.trim().length<=4&&prev.transform[5]-x.transform[5]<step*.83){
    out.at(-1).word+=x.str.trim()
    out.at(-1).parts.push(x)
   }else out.push({word:x.str.trim(),parts:[x]})
  }
 }
 return out
}
export function wordBoxes(layout){
 const map=new Map(),{view}=layout
 for(const {word,parts} of wordGrid(layout.items)||[]){
  if(!map.has(word))map.set(word,[])
  for(const item of parts){
   const [x,y]=view.convertToViewportPoint(item.transform[4],item.transform[5])
   const h=item.height*view.scale
   map.get(word).push([x/view.width,(y-h)/view.height,item.width*view.scale/view.width,h*1.3/view.height])
  }
 }
 return map
}
