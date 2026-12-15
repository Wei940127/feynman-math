# 知页 · 费曼学习书桌

浏览器本地阅读 PDF、TXT 和 Markdown 教材。先探索，再合书讲解、对照查漏、换题验证。可自由切换步骤，支持分页面笔记与 Markdown 导出。

## 启动

在仓库目录执行 `python -m http.server 4268 --bind 127.0.0.1`，访问 http://127.0.0.1:4268/ 。请使用现代浏览器和 localhost 或 HTTPS，避免直接双击 HTML。

## GitHub Pages

将本仓库的 main 分支推送至 GitHub。在 Settings → Pages 选择 Deploy from a branch，分支 main、目录 / (root)，保存。使用 Pages 显示的站点地址。站点无需构建，不需要 API 密钥。不要将教材、学生笔记或密钥提交到仓库。

## 范围

- PDF.js 5.6.205 随站点提供，许可证见 vendor/LICENSE。PDF 按物理页阅读。扫描页可手填主题，没有 OCR。文本按标题和长度分段，Markdown 以纯文本显示。
- 引导题由 app.js 的 prompts 匹配可编辑主题，其他内容使用通用提问。没有联网模型或自动评分。
- 文件留在内存，重新进入需再次选择文件。笔记以文件摘要和页码区分，保存在当前浏览器的 localStorage，同一站点来源可读。共享电脑请留意隐私，清理浏览器数据前先导出笔记。
