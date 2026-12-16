// A site operator sets this URL after deploying the authenticated relay.
export const teacherURL=''
let ticket=''
export async function cloudQuestion(prompt){
 if(!teacherURL.startsWith('https://'))throw Error('未配置云端')
 const url=new URL(teacherURL)
 const preview=document.createElement('dialog')
 preview.innerHTML='<form method="dialog"><h2>确认发送给云端老师</h2><p></p><textarea readonly rows="10" aria-label="即将发送的文字"></textarea><button value="cancel">取消</button><button value="send" class="primary">确认发送</button></form>'
 preview.querySelector('p').textContent='以下文字会交给 '+url.host+' 及其模型服务商。请先核对个人信息。'
 preview.querySelector('textarea').value=prompt
 document.body.append(preview)
 const consent=await new Promise(resolve=>{preview.onclose=()=>resolve(preview.returnValue==='send');preview.showModal()})
 preview.remove()
 if(!consent)throw Object.assign(Error(),{cancelled:true})
 if(!ticket)ticket=window.prompt('输入老师发给你的课堂访问码。请勿输入模型密钥。')?.trim()||''
 if(!ticket)throw Object.assign(Error(),{cancelled:true})
 const res=await fetch(url,{method:'POST',redirect:'error',credentials:'omit',headers:{'Content-Type':'application/json',Authorization:'Bearer '+ticket},body:JSON.stringify({prompt}),signal:AbortSignal.timeout(60000)})
 if(res.status===401)ticket=''
 if(!res.ok)throw Error('请求未完成')
 const {answer}=await res.json()
 if(typeof answer!=='string'||!answer.trim())throw Error('没有回答')
 return answer
}
