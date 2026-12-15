// Only documented concepts are shared automatically. Unfamiliar headings keep a book-specific ID.
const groups=[
'正数和负数 有理数 有理数的分类 数轴 相反数 绝对值 有理数的大小比较 有理数的加法 有理数的减法 有理数的乘法 有理数的除法 乘方 科学记数法 近似数 平方根 算术平方根 立方根 无理数 实数 二次根式',
'代数式 整式 单项式 多项式 同类项 合并同类项 去括号 等式的性质 一元一次方程 移项 二元一次方程 二元一次方程组 消元法 不等式 不等式的性质 一元一次不等式 一元一次不等式组 分式 分式方程 因式分解 平方差公式 完全平方公式 一元二次方程 判别式 配方法',
'平面直角坐标系 有序数对 函数图象 正比例函数 一次函数 反比例函数 二次函数 函数 自变量 比例关系 正比例 反比例 百分数 比例尺',
'几何图形 立体图形 平面图形 直线 射线 线段 线段的中点 角平分线 余角 补角 对顶角 垂线 平行线 同位角 内错角 同旁内角 平移 轴对称 中心对称 旋转 三角形 内角和 全等三角形 等腰三角形 直角三角形 勾股定理 相似三角形 平行四边形 矩形 菱形 正方形 圆周角 圆心角 切线 圆周率 圆的面积 表面积 体积 锐角三角函数 正弦 余弦 正切',
'抽样调查 全面调查 频数 频率 直方图 平均数 中位数 众数 方差 概率 随机事件 样本容量',
'温度 摄氏温度 速度 平均速度 密度 路程 匀速直线运动 测量误差 重力 压强 浮力 功率 欧姆定律 电流 电压 电阻 电功率 比热容 熔化 凝固 沸点 反射定律 光的折射 凸透镜 化学式 质量守恒定律 化学方程式 溶解度 细胞膜 细胞核 呼吸作用 光合作用 生态系统 经纬度 海拔']
const dict=groups.flatMap((line,g)=>line.split(' ').map(name=>({g,name}))).sort((a,b)=>b.name.length-a.name.length)
const common=new Set(dict.map(x=>x.name))
export const links=[]
for(const path of [
'正数和负数 有理数 有理数的分类','正数和负数 数轴 相反数 绝对值 有理数的大小比较','数轴 绝对值','有理数 有理数的加法 有理数的减法','有理数 有理数的乘法 有理数的除法','有理数的乘法 乘方 科学记数法','乘方 平方根 算术平方根 二次根式','乘方 立方根','有理数 实数','无理数 实数','数轴 平面直角坐标系 函数图象 一次函数 二次函数','有序数对 平面直角坐标系','代数式 整式 单项式 同类项 合并同类项 一元一次方程 二元一次方程组 消元法','等式的性质 移项 一元一次方程','二元一次方程 二元一次方程组','整式 多项式 因式分解 一元二次方程','分式 分式方程','有理数的大小比较 不等式 不等式的性质 一元一次不等式 一元一次不等式组','代数式 函数 一次函数','函数 反比例函数','几何图形 平面图形 三角形 直角三角形 勾股定理','几何图形 立体图形 体积','直线 射线 线段 线段的中点','直线 平行线 平行四边形 矩形 正方形','三角形 全等三角形 相似三角形','抽样调查 频数 频率 概率','平均数 方差','速度 匀速直线运动','电流 欧姆定律','电压 欧姆定律','电阻 欧姆定律']){
 const a=path.split(' ');a.slice(1).forEach((v,j)=>links.push([a[j],v,'先修']))
}
for(const pair of ['正数和负数 温度','正数和负数 海拔','绝对值 测量误差','比例关系 密度','比例关系 速度','一次函数 匀速直线运动','函数图象 匀速直线运动','反比例函数 欧姆定律','平面直角坐标系 经纬度','体积 密度','百分数 频率','比例尺 路程','方差 测量误差','一元一次方程 密度'])links.push([...pair.split(' '),'应用'])
export function analyze(pages,id){
 const nodes=new Map(),edges=[],seen=new Set()
 let chapter='',parent=''
 function connect(a,b,type){
  if(!a||!b||a===b)return
  const key=JSON.stringify([a,b,type])
  if(!seen.has(key)){edges.push([a,b,type]);seen.add(key)}
 }
 pages.forEach((raw,index)=>{
  const p=index+1
  const text=raw.normalize('NFKC').replace(/[\ue000-\uf8ff]/g,'.').replace(/[\x00-\x09\x0b-\x1f]/g,'').replace(/[ \t]+/g,' ').trim()
  const flat=text.replace(/\s/g,'')
  if(!flat||/^目录/.test(flat)||(/第.{1,3}章/.test(flat)&&text.split('\n').filter(t=>/\s\d+\s*$/.test(t)).length>5))return
  function add(name,g,kind,priority=0){
   const k=common.has(name)?name:id+'::'+name
   const at=flat.indexOf(name)
   const line=flat.slice(Math.max(0,at-35),Math.max(0,at)+180)
   const preface=p<=10&&/亲爱的同学|写给同学|致同学|致读者|前言|编者的话/.test(flat.slice(0,110))
   const quality=priority-(preface?20:0)+(/叫作|称为|叫做|是指|定义|一般地/.test(line)?3:0)+(line.length>30?1:0)
   if(!nodes.has(k))nodes.set(k,{k,name,g,kind,p,quote:line,quality,pages:[]})
   const node=nodes.get(k)
   if(!node.pages.includes(p))node.pages.push(p)
   if(quality>node.quality)Object.assign(node,{p,quote:line,quality,kind})
   return k
  }
  const found=[]
  for(const line of text.split('\n')){
   const v=line.trim(),m=v.match(/^(#{1,6}\s+|第[一二三四五六七八九十百\d]+[章单元节]+\s*|\d{1,2}(?:\.\d{1,2}){1,3}\s*|\d{1,2}[、.]\s+)(.{2,36})$/)
   let title=m?.[2]?.trim()||''
   if(!title&&v.length<=22&&/^[\u4e00-\u9fff]{2,18}$/.test(v)&&v===text.split('\n')[0]&&text.length>v.length)title=v
   if(!title||/[。；？！=?!;,.“”]|目录|小结|练习|习题|复习题|数学活动|答案|参考文献|致同学|年级|印刷|所示|如图|多少|第.{1,3}章/.test(title)||!/[a-zA-Z\u4e00-\u9fff]/.test(title))continue
   if(!v.startsWith('#')&&(/\d|^[a-z]|^[（(]|^个|°|是$|\s/.test(title)||title.length>18))continue
   const h=add(title,dict.find(x=>x.name===title)?.g??6,'标题',5)
   if(m&&/^(#\s|第.+[章元])/.test(m[1])){chapter=h;parent=h}
   else{connect(chapter,h,'包含');parent=h}
   found.push(h)
  }
  for(const m of flat.matchAll(/(?:叫作|叫做|称为|称作|简称为?)[“「]?([\u4e00-\u9fff]{2,12})(?=[”」。.,，;；(])/g)){
   if(/^(它|这|一个|两|该)|的|我们|什么/.test(m[1]))continue
   found.push(add(m[1],6,'定义候选',4))
  }
  let rest=flat
  for(const {name,g} of dict){
   if(!rest.includes(name))continue
   rest=rest.replaceAll(name,' ')
   const k=add(name,g,'术语',flat.indexOf(name)<45?2:0)
   found.push(k)
  }
  const unique=[...new Set(found)]
  for(const k of unique){
   if(parent&&nodes.get(parent).pages.includes(p))connect(parent,k,'同页')
   else if(chapter&&chapter!==k)connect(chapter,k,'章节')
  }
  if(unique.length>1&&unique.length<=8)unique.slice(1).forEach(k=>connect(unique[0],k,'同页'))
 })
 return {nodes:[...nodes.values()],edges}
}
export const termKey=(title,id)=>common.has(title)?title:id+'::'+title
