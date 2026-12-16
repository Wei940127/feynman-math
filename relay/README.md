# 可选的课堂文字问答服务

默认关闭。前端继续使用 GitHub Pages，本目录是独立的 Cloudflare Worker。上线前由管理员确认服务商、费用上限、未成年人数据处理和授权。不要把密钥、课堂码或真实教材提交到仓库。

1. 在独立 Worker 环境使用 wrangler.toml，核对 SITE_ORIGIN 是实际网站来源。LIMIT 是限流绑定，未配置时拒绝服务。
2. 通过部署平台的秘密管理配置 MODEL_KEY、MODEL、CHAT_URL 和 CLASS_CODE。CHAT_URL 为可信供应商的完整 HTTPS Chat Completions 兼容接口，须支持 messages、max_tokens 和 choices[0].message.content。CLASS_CODE 使用独立生成的至少 16 位随机课堂码，定期轮换。课堂码会交给学生，不能复用 API 密钥。
3. 部署并验证 /teach。未授权请求应被拒绝。按 IP 限流不能代替服务商预算限制。关闭请求正文日志。课堂码只是班级共享访问控制，生产环境有独立账号需求时需接入身份认证。
4. 在 teacher.js 中将 teacherURL 设为部署后的完整 HTTPS 地址，路径为 /teach。同步更新引用版本和使用指南。核对请求预览、取消、中文回答、超时回退与额度限制后开放课堂。
5. 前端仅在学生选择云端并逐次确认后发送预览中的文字。原图不发送到这个服务。取消开放时清空 teacherURL，撤销课堂码并停用服务。

本地测试可在项目根目录运行 node tests/desk.mjs。测试使用模拟响应，不会产生模型费用。
