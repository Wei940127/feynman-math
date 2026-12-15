# 知页 · 费曼学习书桌

浏览器本地阅读 PDF、TXT 和 Markdown 教材。先探索，再合书讲解、对照查漏、换题验证。可自由切换步骤，支持分页面笔记与 Markdown 导出。

## 启动

在仓库目录执行 `python -m http.server 4268 --bind 127.0.0.1`，访问 http://127.0.0.1:4268/ 。请使用现代浏览器和 localhost 或 HTTPS，避免直接双击 HTML。

## GitHub Pages

将本仓库的 main 分支推送至 GitHub。在 Settings → Pages 选择 Deploy from a branch，分支 main、目录 / (root)，保存。使用 Pages 显示的站点地址。站点无需构建，不需要 API 密钥。不要将教材、学生笔记或密钥提交到仓库。

## 全书地图

- 可以一次选择多本 PDF、Markdown、TXT。每本书按文件内容摘要去重，从第一页解析到末页。文件原件、来源片段、节点与自查记录存入浏览器 IndexedDB。原有第一章课程档案与页笔记仍使用 localStorage。仅同一设备、同一浏览器和来源可读。导出 JSON 不含原书，不能替代原书备份。移出书架会移除网页在本机保存的该书副本及索引，保留学习记录。
- 文字层通过 PDF.js 读取。扫描页可在选中一本书后手动启动本地中文 OCR。结果需核对，复杂公式、表格及图像可能缺失。Markdown 与 TXT 页码是文本分段序号。
- extract.js 从术语表、标题和定义提示词生成候选。规范词同名共享，其他同名条目由用户对照确认。内置先修与应用边是教学建议，章节和同页边仅代表结构或共现。全图显示当前筛选范围，局部视图最多显示 20 个邻近或同书节点。
- 设备端 AI 补提与讲解依赖浏览器支持中文 LanguageModel，可能需下载模型。建议仅保留可在原文定位的字符串，选中后才入库。无中文模型时使用规则提取和基于原文的八步自学任务，不接入云端。
- 人教版七年级上册第一章有六节专门设计的交互课程与评分。其他知识点完成八步记录后只标记为已自查。收录不计作学会。
- 共用电脑请留意隐私。不要上传不适合在该浏览器保存的材料。清除站点数据会移除书架和学习记录。

## 本地依赖

PDF.js 5.6.205、Cytoscape.js 3.33.1、Tesseract.js 7 与 Tesseract core 的许可证随 vendor 提供。中文模型取自 [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast/blob/main/chi_sim.traineddata)，适用 Apache 2.0，见 vendor/core-LICENSE。

## 使用指南维护

修改用户功能时须在同一提交更新 help.js，具体检查见 GUIDE-REVIEW.md。新克隆仓库后执行 git config --local core.hooksPath .githooks 启用提交检查。
