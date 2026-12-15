# 恢复与发布

## 重装系统后

~~~sh
git clone https://github.com/dyao12906-web/yao-angle-lab.git
cd yao-angle-lab
npm ci
node --test tests/angle.test.js
npm run dev
~~~

主分支 main 保存可编辑源码，gh-pages 保存静态构建。恢复历史版本前先用 git status 检查未提交修改。用 git switch -c review-20261216 portfolio-20261216 在独立分支查看本次版本。旧版源代码提交为 5760037，旧版静态站为 ac4e25e。

## 不在 Git 里的数据

本机 .env、托管环境变量、浏览器存档和人工反馈不会随 Git 恢复。更换电脑前分别备份。评测 CSV 用于分析，当前没有导回功能。不要上传含客户信息的表格。

## 发布检查

- Netlify 根路径部署。构建命令 npm run build，产物目录 dist，函数目录 netlify/functions。按 .env.example 在托管控制台配置模型。检查主页、五个项目、返回主页和两个函数。不要从静态站判断主站 API 状态。
- GitHub Pages 使用 npm run build -- --base=/yao-angle-lab/ 。仅将本次产物发布到 gh-pages，保留分支历史。GitHub Pages 不运行服务端函数。
- 核实手机端首屏、键盘操作、三种平台、模型失败回退、评测保存和 CSV。模型响应质量需要另做真实抽样。
- 修改前创建分支，用 git diff 核对文件。只暂存预期源码。提交并推送后记录版本号，必要时通过 git revert 生成回退提交。
