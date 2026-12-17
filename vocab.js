const term=/^[a-zA-Z][a-zA-Z'’.-]*(?: +[a-zA-Z][a-zA-Z'’.-]*){0,6}$/
const pos=/(?:^|\s)((?:(?:adj|adv|pron|prep|conj|interj|det|num|art|aux|modal|phr|vt|vi|n|v|a)\.(?:\s*[&/]\s*)?)+)\s*/i
const ipa=/\/[^/\u3400-\u9fff，。\n]{1,55}\/|\[[^\]\n]{1,55}\]/
const han=/[\u3400-\u9fff]/
function cells(line){
 return (line.match(/"(?:[^"]|"")*"|[^,\t|]+/g)||[]).map(x=>x.trim().replace(/^"|"$/g,'').replaceAll('""','"')).filter(Boolean)
}
function parse(line){
 let s=line.replace(/^\s*(?:[-*•·▪]\s*|\(?\d{1,4}\)?[、.)：:\s,]+)\s*/,'').replaceAll('**','').replace(/^\||\|$/g,'').trim()
 if(!s||s.length>260||/^(?:word|english|vocabulary|phrase|单词|英文|序号)[,|\s]/i.test(s))return
 const parts=cells(s)
 if(parts.length>1&&han.test(parts[0])&&term.test(parts[1]))parts.splice(0,2,parts[1],parts[0])
 const table=/[\t|,]/.test(s)&&parts.length>1
 let word='',example=''
 if(table){
  word=parts.shift()
  const i=parts.findIndex(x=>han.test(x))
  if(i>=0&&parts.length>i+1)example=parts.splice(i+1).join('，')
  s=parts.join(' ')
 }
 const sound=s.match(ipa)?.[0]||''
 s=s.replace(ipa,' ').trim()
 const tag=s.match(pos)?.[1]||''
 if(!table)word=s.split(pos)[0].split(/[\u3400-\u9fff:=（(—–]|\s+-\s+/)[0].trim().replace(/[-：]+$/,'').trim()
 if(!term.test(word)||word.length>70||/^(?:unit|chapter|lesson|page|example|vocabulary|words|word list)$/i.test(word))return
 let meaning=(table?s:s.slice(word.length)).replace(pos,' ').replace(/^[\s:：=—–-]+/,'').trim()
 if(!meaning&&!sound&&!tag&&!table&&(!term.test(s)||s.endsWith('.')))return
 return {word,sound,tag,meaning,example,quote:line}
}
export function vocabularyIndex(pages,id,title='',force=false){
 const named=/headwords|词表|单词|词汇|词组|vocab|word[ _-]*list/i.test(title)
 let chapter='',last,total=0,paired=0
 const rows=[],outline=[]
 for(const [i,page] of pages.entries()){
  const p=i+1
  for(const raw of page.split(/\r?\n/)){
   const line=raw.normalize('NFKC').trim()
   if(!line||/^headwords of the /i.test(line))continue
   if(/^(?:#+\s*|(?:Unit|Module|Lesson|Chapter|Day)\s*\d+|第.{1,6}(?:课|单元))/i.test(line)){
    chapter=line.replace(/^#+\s*/,'').slice(0,80)
    outline.push({name:chapter,depth:0,p,k:id+'::unit:'+outline.length})
    last=null;continue
   }
   if(last&&/^(例句[:：]|例[:：]|example:|e\.g\.)/i.test(line)){last.example=line;continue}
   if(last&&!last.meaning&&han.test(line)&&line.length<55&&!/^[a-z]/i.test(line)){
    last.meaning=line;last.quote+='\n'+line;paired++;continue
   }
   total++
   const row=parse(line)
   if(!row){last=null;continue}
   row.p=p;row.chapter=chapter
   if(han.test(row.meaning)||row.sound||row.tag)paired++
   rows.push(row);last=row
  }
 }
 const bare=rows.filter(x=>!x.meaning&&!x.word.includes(' ')&&!x.word.endsWith('.')).length
 if(!force&&!(paired>=3&&paired>=total*.55||bare>=5&&bare>=total*.9||named&&rows.length&&rows.length>=total*.5))return
 const index=new Map()
 for(const r of rows){
  if(!force&&!named&&!r.sound&&!r.tag&&!r.meaning&&r.word.includes(' '))continue
  const k=id+'::word:'+r.word
  if(!index.has(k))index.set(k,{k,name:r.word,p:r.p,pages:[],chapter:r.chapter,kind:'英语词条',quote:r.quote,g:6,entries:[]})
  const n=index.get(k)
  if(!n.pages.includes(r.p))n.pages.push(r.p)
  n.entries.push(r)
 }
 if(!index.size)return
 if(!outline.length){
  const ranges=new Map()
  for(const r of rows){
   if(!ranges.has(r.p))ranges.set(r.p,{first:r.word})
   ranges.get(r.p).last=r.word
  }
  for(const [p,{first,last}] of ranges)outline.push({name:first+' – '+last,p,depth:0,k:id+'::page:'+p})
 }
 return {subject:'英语',vocabulary:true,nodes:[...index.values()],outline,edges:[]}
}
