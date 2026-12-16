const fmt=x=>Number(x.toFixed(5)).toString().replace('-','−')
const signed=x=>x<0?' − '+fmt(-x):' + '+fmt(x)
export function polynomial(a,b,c,x){
 const y=a*x*x+b*x+c
 if(!a)return {y,root:b?-c/b:null}
 const h=-b/(2*a),k=c-b*b/(4*a)
 return {y,h,k,delta:b*b-4*a*c}
}
export function coefficients(text){
 const s=text.normalize('NFKC').replace(/\s/g,'').replaceAll('−','-').replaceAll('x2','x^2').replaceAll('X','x')
 if(!/^y=/.test(s))return
 const parts=s.slice(2).match(/[+-]?[^+-]+/g)
 if(!parts||parts.join('')!==s.slice(2))return
 const result=[0,0,0]
 for(const term of parts){
  const m=term.match(/^([+-]?)(\d+(?:\.\d+)?)?(x(?:\^2)?)?$/)
  if(!m||(!m[2]&&!m[3]))return
  result[m[3]==='x^2'?0:m[3]?1:2]+=(m[1]==='-'?-1:1)*Number(m[2]||1)
 }
 if(result.every(v=>Math.abs(v)<=100))return result
}
export function formula(root,initial,remember){
 root.innerHTML='<div class="equation"><span>y = </span><button>a</button>x² + <button>b</button>x + <button>c</button></div><p></p><input aria-label="编辑函数式" placeholder="例如 y = 2x² − 3x + 1"><button>载入算式</button><small role="status"></small><svg viewBox="0 0 340 208" role="img" aria-label="函数图像与代入点"></svg><strong></strong><div class="coeff"></div><details><summary>展开计算与等价变形</summary><p></p></details>'
 const $=s=>root.querySelector(s),input=$('input'),fields=[]
 const explain=['a 决定开口方向。取零时，二次项消失。','b 是一次项系数。a 不为零且保持不变时，改变 b，观察对称轴 x = −b/(2a)。','c 是纵轴截距。令 x = 0，右边只剩 c。']
 root.querySelectorAll('.equation button').forEach((btn,i)=>btn.onclick=()=>{$('p').textContent=explain[i];fields[i].focus()})
 function paint(){
  const [a,b,c,x]=fields.map(e=>{e.nextSibling.textContent=e.value;return +e.value})
  const {y,h,k,delta,root:zero}=polynomial(a,b,c,x)
  const expr=fmt(a)+'x²'+signed(b)+'x'+signed(c)
  const R=Math.max(5,Math.abs(x)+1),T=Math.max(6,Math.ceil(Math.abs(y)*1.12),Math.abs(c)+1)
  const X=v=>170+v*146/R,Y=v=>101-v*82/T
  const line=(u,v,m,n,color)=>'<line x1="'+u+'" y1="'+v+'" x2="'+m+'" y2="'+n+'" stroke="'+color+'"/>'
  let svg=''
  for(let j=-4;j<=4;j++)svg+=line(24,101+20.5*j,316,101+20.5*j,'#dce8e4')+line(170+j*36.5,19,170+j*36.5,183,'#dce8e4')
  svg+=line(24,101,316,101,'#689486')+line(170,19,170,183,'#689486')
  let path=''
  for(let i=-160;i<=160;i++){
   const u=R*i/160,v=polynomial(a,b,c,u).y
   path+=(i===-160?'M':'L')+X(u)+' '+Y(v)
  }
  if(a&&Math.abs(h)<=R)svg+=line(X(h),19,X(h),183,'#daa847')
  svg+='<path d="'+path+'" fill="none" stroke="#166450" stroke-width="2.5"/><circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="#df642d"/><text x="175" y="15">'+T+'</text><text x="318" y="98">'+R+'</text><text x="10" y="202">x ±'+R+'　y ±'+T+'　纵轴自动缩放</text>'
  $('svg').innerHTML=svg
  $('strong').textContent='y = '+expr+'　点 ('+fmt(x)+', '+fmt(y)+')'
  $('summary + p').textContent='代入 x = '+fmt(x)+'\n先平方，得到 '+fmt(x*x)+'\n再乘系数并相加\n'+fmt(a*x*x)+signed(b*x)+signed(c)+' = '+fmt(y)+'\n'+(a?'配方后（显示值取近似）\ny ≈ '+fmt(a)+'(x'+signed(-h)+')²'+signed(k)+'\n顶点 ≈ ('+fmt(h)+', '+fmt(k)+')\n判别式 b² − 4ac ≈ '+fmt(delta):b?'直线与横轴交点的横坐标 ≈ '+fmt(zero):'函数值与 x 无关。')
  remember([a,b,c,x])
 }
 function set(values){
  values.forEach((v,i)=>{
   const f=fields[i];f.min=Math.min(-6,Math.floor(v));f.max=Math.max(6,Math.ceil(v));f.step='any';f.value=v
  })
  paint()
 }
 for(const name of ['a','b','c','x']){
  const row=document.createElement('label')
  row.innerHTML=name+'<input type="range"><output></output>'
  $('.coeff').append(row);const field=row.querySelector('input');fields.push(field)
  field.oninput=()=>{field.value=Math.round(+field.value*10)/10;paint()}
 }
 $('input + button').onclick=()=>{
  const values=coefficients(input.value)
  $('small').textContent=values?'已更新图像。':'请输入 y = ax² + bx + c 形式的数字算式，各系数绝对值不超过 100。'
  if(values)set([...values,+fields[3].value])
 }
 set(initial)
}
