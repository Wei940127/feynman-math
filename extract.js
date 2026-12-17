import {vocabulary,subjectOf} from './subjects.js'
// Only documented concepts are shared automatically. Unfamiliar headings keep a book-specific ID.
const groups=[
'正数和负数 有理数 有理数的分类 数轴 相反数 绝对值 有理数的大小比较 有理数的加法 有理数的减法 有理数的乘法 有理数的除法 乘方 科学记数法 近似数 平方根 算术平方根 立方根 无理数 实数 二次根式',
'代数式 整式 单项式 多项式 同类项 合并同类项 去括号 等式的性质 一元一次方程 移项 二元一次方程 二元一次方程组 消元法 不等式 不等式的性质 一元一次不等式 一元一次不等式组 分式 分式方程 因式分解 平方差公式 完全平方公式 一元二次方程 判别式 配方法',
'分段函数 平面直角坐标系 有序数对 函数图象 正比例函数 一次函数 反比例函数 二次函数 函数 自变量 比例关系 正比例 反比例 百分数 比例尺',
'平行投影 中心投影 正投影 投影线 投影面 三视图 展开图 几何图形 立体图形 平面图形 直线 射线 线段 线段的中点 角平分线 余角 补角 对顶角 垂线 平行线 同位角 内错角 同旁内角 平移 轴对称 中心对称 旋转 三角形 内角和 全等三角形 等腰三角形 直角三角形 勾股定理 相似三角形 平行四边形 矩形 菱形 正方形 圆周角 圆心角 切线 圆周率 圆的面积 表面积 体积 锐角三角函数 正弦 余弦 正切',
'抽样调查 全面调查 频数 频率 直方图 平均数 中位数 众数 方差 概率 随机事件 样本容量',
'温度 摄氏温度 速度 平均速度 密度 路程 匀速直线运动 测量误差 重力 压强 浮力 功率 欧姆定律 电流 电压 电阻 电功率 比热容 熔化 凝固 沸点 反射定律 光的折射 凸透镜 化学式 质量守恒定律 化学方程式 溶解度 细胞膜 细胞核 呼吸作用 光合作用 生态系统 经纬度 海拔']
const dict=groups.flatMap((line,g)=>line.split(' ').map(name=>({g,name}))).sort((a,b)=>b.name.length-a.name.length)
for(const name of vocabulary)if(!dict.some(x=>x.name===name))dict.push({g:5,name})
dict.sort((a,b)=>b.name.length-a.name.length)
const common=new Set(dict.map(x=>x.name))
export const links=[]
for(const path of ['直线 平行投影 正投影 三视图','直线 中心投影','函数 分段函数',
'正数和负数 有理数 有理数的分类','正数和负数 数轴 相反数 绝对值 有理数的大小比较','数轴 绝对值','有理数 有理数的加法 有理数的减法','有理数 有理数的乘法 有理数的除法','有理数的乘法 乘方 科学记数法','乘方 平方根 算术平方根 二次根式','乘方 立方根','有理数 实数','无理数 实数','数轴 平面直角坐标系 函数图象 一次函数 二次函数','有序数对 平面直角坐标系','代数式 整式 单项式 同类项 合并同类项 一元一次方程 二元一次方程组 消元法','等式的性质 移项 一元一次方程','二元一次方程 二元一次方程组','整式 多项式 因式分解 一元二次方程','分式 分式方程','有理数的大小比较 不等式 不等式的性质 一元一次不等式 一元一次不等式组','代数式 函数 一次函数','函数 反比例函数','几何图形 平面图形 三角形 直角三角形 勾股定理','几何图形 立体图形 体积','直线 射线 线段 线段的中点','直线 平行线 平行四边形 矩形 正方形','三角形 全等三角形 相似三角形','抽样调查 频数 频率 概率','平均数 方差','速度 匀速直线运动','电流 欧姆定律','电压 欧姆定律','电阻 欧姆定律']){
 const a=path.split(' ');a.slice(1).forEach((v,j)=>links.push([a[j],v,'先修']))
}
for(const pair of ['正数和负数 温度','正数和负数 海拔','绝对值 测量误差','比例关系 密度','比例关系 速度','一次函数 匀速直线运动','函数图象 匀速直线运动','反比例函数 欧姆定律','平面直角坐标系 经纬度','体积 密度','百分数 频率','比例尺 路程','方差 测量误差','一元一次方程 密度'])links.push([...pair.split(' '),'应用'])
export function analyze(pages,id,title=""){
 const subject=subjectOf(title,pages.slice(0,60).join(" "))
 const nodes=new Map(),edges=[],seen=new Set()
 let chapter='',parent='',section=''
 const outline=[]
 function connect(a,b,type){
  if(!a||!b||a===b)return
  const key=JSON.stringify([a,b,type])
  if(!seen.has(key)){edges.push([a,b,type]);seen.add(key)}
 }
 pages.forEach((raw,index)=>{
  const p=index+1
  const text=raw.normalize('NFKC').replace(/[\ue000-\uf8ff]/g,'.').replace(/[\x00-\x09\x0b-\x1f]/g,'').replace(/[ \t]+/g,' ').trim()
  const lines=text.replace(/^(第[一二三四五六七八九十百\d]+章)[ \t]*\n([\u4e00-\u9fff]{2,18})$/gm,'$1 $2').split('\n')
  // Some editions print the chapter in the running header on alternating pages.
  const header=/^第[一二三四五六七八九十百\d]+章\s*[^\d]{2,18}$/
  const lead=lines.slice(0,5).findIndex(t=>header.test(t))
  if(lead>0)lines.unshift(...lines.splice(lead,1))
  if(lead<0&&lines.slice(0,3).some(t=>/^1\s+[\u4e00-\u9fff]{2,18}$/.test(t))){
   const upcoming=(pages[index+1]||'').match(/^(?:\d+\s*)?(第[一二三四五六七八九十百\d]+章)\s*([\u4e00-\u9fff]{2,18})\s*$/m)
   if(upcoming&&nodes.get(chapter)?.name!==upcoming[2])lines.unshift(upcoming[1]+' '+upcoming[2])
  }
  const flat=text.replace(/\s/g,'')
  if(!flat||/…{3}|MULU目录/.test(flat.slice(0,400))&&/第.{1,3}章/.test(flat)||/^目录/.test(flat)||(/第.{1,3}章/.test(flat)&&text.split('\n').filter(t=>/\s\d+\s*$/.test(t)).length>5))return
  function add(name,g,kind,priority=0){
   const k=common.has(name)&&!(subject==="编程"&&name==="函数")?name:id+'::'+name
   const at=flat.indexOf(name)
   const line=/[a-z]/i.test(name)?text.slice(Math.max(0,text.indexOf(name)-35),Math.max(0,text.indexOf(name))+180):flat.slice(Math.max(0,at-35),Math.max(0,at)+180)
   const preface=p<=10&&/亲爱的同学|写给同学|致同学|致读者|前言|编者的话/.test(flat.slice(0,110))
   const heading=kind==='标题'
   const direct=at>=0&&/叫作|称为|叫做|定义|是指/.test(flat.slice(Math.max(0,at-10),at+name.length+6))
   const exercise=/^(练习|习题|复习题|单元测试|答案)/.test(flat)
   const quality=priority+(heading?6:0)+(direct?5:0)-(exercise?6:0)-(preface?20:0)+(/叫作|称为|叫做|是指|定义|一般地/.test(line)?3:0)+(line.length>30?1:0)
   const fresh=!nodes.has(k)
   if(fresh)nodes.set(k,{k,name,g,kind,p,quote:line,quality,pages:[]})
   const node=nodes.get(k)
   if(!node.pages.includes(p))node.pages.push(p)
   if(fresh||quality>node.quality){
    Object.assign(node,{p,quote:line,quality,kind})
    node.chapter=nodes.get(chapter)?.name||''
    node.section=section===name?'':section
    node.evidence=preface?'前言提及':exercise?'练习':heading?'标题':direct?'定义附近':'正文提及'
    node.example=flat.match(/例[题]?\d+.{4,130}/)?.[0]||''
   }
   return k
  }
  const found=[]
  for(const [num,line] of lines.entries()){
   const v=line.trim().replace(/^(?:Chapter|Unit|Part)\s+[\dIVX]+[\s.:：-]+/i,'# ').replace(/^(?:Lesson|Section)\s+\d+[\s.:：-]+/i,'## ').replace(/^第[一二三四五六七八九十百\d]+[课篇讲][\s.:：、]*/,'## ').replace(/^(#+\s+)第[一二三四五六七八九十百\d]+章\s*/,'$1'),m=v.match(/^(#{1,6}\s+|第[一二三四五六七八九十百\d]+[章单元节]+\s*|\d{1,2}(?:\.\d{1,2}){1,3}\s*|\d{1,2}\s+|\d{1,2}[、.]\s+)(.{2,36})$/)
   let title=m?.[2]?.trim()||''
   if(!title&&v.length<=22&&/^[\u4e00-\u9fff]{2,18}$/.test(v)&&v===text.split('\n')[0]&&text.length>v.length)title=v
   if(!title||/[。；？！=?!;,.“”]|目录|小结|练习|习题|复习题|数学活动|答案|参考文献|致同学|年级|印刷|所示|如图|多少|第.{1,3}章/.test(title)||!/[a-zA-Z\u4e00-\u9fff]/.test(title))continue
   if(!v.startsWith('#')&&(/\d|^[a-z]|^[（(]|^个|°|是$|\s/.test(title)||title.length>18))continue
   if(/^(?:请|判断|求出|化简|计算|解下列|下列|利用|试一试|想一想|观察|连一连|填空|选择|证明|列代数式)|[：:]$/.test(title))continue
   if(m&&/^\d+\s/.test(m[1])&&(num>5||/题|问题|计算|求下|证明|探究|例题|做一做|想一想|随堂|议一议|回顾|反思|总结|拓展/.test(title)))continue
   const isChapter=m&&/^(#\s|第.+[章元])/.test(m[1])
   if(isChapter&&nodes.get(chapter)?.name===title)continue
   if(isChapter){chapter='';section=''}
   else section=title
   const h=add(title,dict.find(x=>x.name===title)?.g??6,'标题',5)
   if(isChapter){chapter=h;parent=h}
   else{connect(chapter,h,'包含');parent=h}
   if(m&&!outline.some(t=>t.k===h&&t.depth===(isChapter?0:1)))outline.push({p,k:h,name:title,depth:isChapter?0:1})
   found.push(h)
  }
  for(const m of flat.matchAll(/(?:叫作|叫做|称为|称作|简称为?)[“「]?([\u4e00-\u9fff]{2,12})(?=[”」。.,，;；(])/g)){
   if(/^(它|这|一个|两|该)|的|我们|什么/.test(m[1]))continue
   found.push(add(m[1],6,'定义候选',4))
  }
  for(const m of text.matchAll(/^(?:[-*] +)?(?:\*\*)?([\u4e00-\u9fff]{2,12}|[A-Za-z][A-Za-z -]{1,32}?)(?:\*\*)?(?:是指|指的是|\s+is defined as\s+|\s+refers to\s+|[：:]\s*)(?=.{5})/gmi)){
   if(!/^(例|注意|提示|问题|答案|思考|例如|说明|小结|解析|练习)/.test(m[1]))found.push(add(m[1],6,'定义候选',4))
  }
  let rest=flat
  for(const {name,g} of dict){
   if(!rest.includes(name))continue
   rest=rest.replaceAll(name,' ')
   const k=add(name,g,'术语',flat.indexOf(name)<45?2:0)
   found.push(k)
  }
  if(!found.length&&text.length>14&&subject!=='数学'){
   const label=text.replace(/^#+\s*/,'').split(/[。！？!?；\n]/)[0].trim().slice(0,30)
   if(label.length>=3)found.push(add(label,6,'段落线索',-1))
  }
  const unique=[...new Set(found)]
  for(const k of unique){
   if(parent&&parent!==chapter&&parent!==k)connect(parent,k,'小节')
   if(parent&&nodes.get(parent).pages.includes(p))connect(parent,k,'同页')
   else if(chapter&&chapter!==k)connect(chapter,k,'章节')
  }
  if(unique.length>1&&unique.length<=8)unique.slice(1).forEach(k=>connect(unique[0],k,'同页'))
 })
 return {subject,nodes:[...nodes.values()],edges,outline}
}
export const termKey=(title,id)=>common.has(title)?title:id+'::'+title
