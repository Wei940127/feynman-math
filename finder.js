const $=id=>document.getElementById(id)
const icons={
 lab:'M9 3h6M10 3v7L4 20h16l-6-10V3M8 14h8',
 pen:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
 page:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
 crop:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 8h8v8H8z',
 chart:'M3 20h18M6 16v-4m6 4V4m6 12V8',
 check:'M4 5h16v14H4zM8 12l3 3 5-6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0'
}
function icon(b,key){
 b.insertAdjacentHTML('afterbegin','<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>')
}
const tools=[
 ['草稿纸','演算、画图、坐标纸、按题保存','scratch','pen'],
 ['框选教材','高亮、截图、数学对象、例题提示、问老师','pen','crop'],
 ['手写批注','在原页写字、画线','scribble','pen'],
 ['本页练习与笔记','写想法、合书讲解','writing','page'],
 ['全书搜索','搜索原文和页码','搜索','search'],
 ['教材目录','章节跳转','目录','book'],
 ['书签','收藏教材页','书签','page'],
 ['摘录','找回框选的原题','摘录','crop'],
 ['双页阅读','并排查看两页 PDF','facing','book'],
 ['专注阅读','隐藏或显示知识点','focusRead','book']
]
const destinations=[
 ['数学工作台','函数、天平、分数、几何和概率','benchLink','chart'],
 ['草稿库','搜索并继续上次演算','padsLink','pen'],
 ['自由实验室','做实验、画图、挑战、验证答案','globalLab','lab'],
 ['学习笔记','查看手写草稿和讲解','notes','page'],
 ['知识地图','查看知识点与跨书关系','atlasLink','chart'],
 ['错题实验室','订正和重做','wrong','check'],
 ['我的数学书','回顾自己的发现','mine','book'],
 ['学习档案','查看掌握和复习记录','studyHistory','page'],
 ['家长与教师报告','查看学习情况','report','chart'],
 ['备份与恢复','导出及导入书桌数据','backup','page'],
 ['使用指南','帮助和反馈意见','method','book']
]
export function arrange(){
 const journal=$('journal').children,paths=$('paths').children
 const entries=[[paths[paths.length-1],'globalLab'],[paths[paths.length-2],'studyHistory'],[journal[0],'wrong'],[journal[1],'mine'],[journal[2],'report']]
 for(const [b,id] of entries){
  if(!b)continue
  if(id!=='globalLab')b.id=id
  const [,desc,,key]=destinations.find(d=>d[2]===id)
  icon(b,key)
  const small=document.createElement('small');small.textContent=desc;b.append(small)
 }
 $('paths').classList.toggle('reviewDue',paths.length>2)
}
export function finder(openRecent,search){
 $('sideNav').onclick=e=>{const id=e.target.closest('button')?.dataset.go;if(!id)return;document.body.classList.remove('navOpen');if(id==='scratch'){$('reader').hidden?openRecent(id):runTool(id)}else if(id==='library'){$('desk').click();$('library').scrollIntoView()}else $(id)?.click()}
 const dialog=$('finder'),input=dialog.querySelector('input'),results=dialog.querySelector('section')
 for(const [id,key] of [['findTools','search'],['scratch','pen'],['pageLab','lab']])icon($(id),key)
 function draw(){
  results.replaceChildren()
  const q=input.value.trim().toLowerCase()
  const command=q&&[...tools,...destinations].some(row=>row[0]===q||row[1].split('、').includes(q))
  if(q&&!command)search(results,q,()=>dialog.close())
  for(const group of [tools,destinations]){
   const matches=group.filter(row=>row.slice(0,2).join('').toLowerCase().includes(q))
   if(!matches.length)continue
   const h=document.createElement('h3')
   h.textContent=group===tools?($('reader').hidden?'课本工具 · 在最近的教材中打开':'课本工具 · 当前页'):'学习与管理'
   results.append(h)
   for(const [title,desc,id,key] of matches){
    const b=document.createElement('button')
    b.textContent=title;icon(b,key)
    const small=document.createElement('small');small.textContent=desc;b.append(small)
    b.onclick=()=>{
     dialog.close()
     if(group===tools){
      if($('reader').hidden)openRecent(id)
      else runTool(id)
     }else if($(id))$(id).click()
    }
    results.append(b)
   }
  }
  if(command)search(results,q,()=>dialog.close())
  if(!results.children.length)results.textContent='没找到，试试「演算」「截图」「复习」。'
 }
 $('findTools').onclick=()=>{input.value='';draw();dialog.showModal();input.focus()}
 dialog.querySelector('button').onclick=()=>dialog.close()
 input.oninput=draw
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();results.querySelector('button')?.click()}}
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
   e.preventDefault();$('findTools').click()
  }
 })
}
export function runTool(id){
 if(innerWidth<=800){$('reader').classList.toggle('toolsOpen',id!=='writing'&&id!=='scratch');$('reader').classList.toggle('railOpen',id==='writing')}
 const b=$(id)||document.querySelector('[data-tool="'+id+'"]')
 if(['writing','pen'].includes(id)&&$('reader').classList.contains('quiet'))$('focusRead').click()
 if(!b||b.hidden||b.disabled){
  const status=$('toolHint');status.hidden=false;status.textContent='这个工具需要 PDF 页面。请回书桌打开 PDF 教材。';return
 }
 if(id==='pen'&&$('ink').classList.contains('drawing')||id==='scribble'&&b.getAttribute('aria-pressed')==='true'||id==='focusRead'&&$('reader').classList.contains('quiet')||id==='facing'&&b.textContent==='单页')return
 if(b.getAttribute('aria-expanded')!=='true')b.click()
 if(id==='writing')$('railTabs').scrollIntoView({block:'nearest'})
}
