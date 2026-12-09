# 个人网站

一个基于 React + Vite 的单页个人网站，视觉方向为暗色、克制、编辑感与轻科技。

公开网址：<https://yao-angle-lab.netlify.app/>

## 本地运行

```bash
npm install
npm run dev
```

构建生产版本：

```bash
npm run build
npm run preview
```

构建结果会生成在 `dist/`。项目已经包含 `netlify.toml` 和 Netlify Function，推荐部署到 Netlify：

```bash
npx netlify-cli login
npx netlify-cli deploy
```

在 Netlify 后台的 Environment Variables 中添加 `AI_API_KEY`、`AI_API_BASE_URL` 和 `AI_MODEL`，然后重新部署。Vercel 也保留支持，Build Command 为 `npm run build`，Output Directory 为 `dist`。

## Angle Lab

Angle Lab 是个人网站内独立的项目原型，访问开发服务器中的 `/angle-lab/` 即可打开。

当前版本已完成表单、平台切换、真实模型调用、生成反馈、人工评测和 CSV 导出。相关代码位于 `angle-lab/`、`api/` 与 `src/angle-lab/`。完整项目说明见 `angle-lab/README.md`。

### 配置真实 AI

1. 将 `.env.example` 复制为 `.env`。
2. 在 `AI_API_KEY=` 后面填写自己的 API 密钥。
3. 默认使用 DeepSeek 的 OpenAI 兼容接口，模型为 `deepseek-flash`。
4. 重新运行 `npm run dev`。

密钥只由 `api/generate.js` 在服务端读取，不会进入浏览器代码。不要将 `.env` 上传到 GitHub 或发给其他人。

生成结果后，可以保存人工判断并导出 CSV。记录只保存在当前浏览器的 `localStorage` 中，不会上传到服务器。

## 如何修改内容

主要信息都集中在 `src/content.js`：

- `profile`：姓名、简介、邮箱、微信、小红书、个人照片路径
- `experiences`：工作与教育经历
- `ideas`：近期灵感
- `notes`：随笔
- `strengths`：个人优势

个人照片可放入 `public/`，再把 `profile.photo` 改为 `/your-photo.jpg`。未设置照片时，网站会显示默认抽象人物视觉。

联系信息目前保持为空，页面会显示“信息待补充”。填写后会自动生成 email 链接；小红书请填写完整主页链接。

## 修改方向

- `src/App.jsx`：页面结构、交互和模块组件
- `src/styles.css`：全站视觉、响应式布局和动画

当前版本没有虚构任何业务指标。拿到真实数据后，建议在经历条目中加入“动作 + 方法 + 结果”的量化证据。

AI 转型、项目选择和八周学习路线见 `docs/ai-portfolio-roadmap.md`。

Angle Lab 第一阶段的 20 条案例评测摘要见 `docs/angle-lab-evaluation.md`。

Memory Inn 是第二个独立项目，访问开发服务器中的 `/memory-inn/` 即可体验。项目说明见 `memory-inn/README.md`。

灰线 GREYLINE 是当前主推的第二个项目，访问 `/greyline/` 即可进行俯视角潜行撤离原型。项目说明见 `greyline/README.md`。

第一人称 3D 版本位于 `/greyline-3d/`，项目说明见 `greyline-3d/README.md`。

草木江湖是当前主推的第二个项目，访问 `/herb-jianghu/` 即可体验草药种植与江湖来客原型。项目说明见 `herb-jianghu/README.md`。
