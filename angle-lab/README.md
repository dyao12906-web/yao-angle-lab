# Angle Lab

面向健康消费品牌内容运营者的 AI 内容选题与风险检查工作台。

## 一句话介绍

输入产品信息、目标用户、用户痛点和发布平台，生成 5 个可以被人判断、取舍和验证的内容角度，并把人工反馈保存为 CSV 测试记录。

## 解决什么问题

内容运营每天需要在多个信息源之间切换：

- 用户真正关心的问题；
- 产品希望表达的信息；
- 不同平台的表达方式；
- 健康与功效宣称的边界；
- 最终是否值得投入生产。

普通聊天工具可以生成一串标题，但很难固定输入、控制输出结构、保留人工判断，也缺少后续评测。Angle Lab 把这条流程拆成可重复执行的四步：简报、生成、人工判断、记录证据。

## 当前功能

- 支持小红书、抖音和视频号三种平台简报。
- 调用 DeepSeek 兼容接口生成恰好 5 个内容角度。
- 每个角度包含用户、切入点、推荐理由和风险提示。
- 没有 API 密钥或接口失败时，自动回退到本地示例数据。
- 支持复制标题、保留、淘汰和人工复核计数。
- 将当前评测保存在浏览器 `localStorage`。
- 导出 UTF-8 CSV，方便用 Excel 分析。
- 桌面与移动端响应式布局。

## 页面演示

本地运行后访问：

```text
http://127.0.0.1:5173/angle-lab/
```

![Angle Lab 界面](../public/angle-lab-preview.png)

## 系统流程

```mermaid
flowchart LR
  A[内容简报] --> B[React 表单]
  B --> C[POST /api/generate]
  C --> D[输入校验与服务端代理]
  D --> E[DeepSeek 模型]
  E --> F[结构化 JSON]
  F --> G[5 个内容角度]
  G --> H[人工保留 / 淘汰]
  H --> I[localStorage 评测记录]
  I --> J[CSV 导出]
```

API 密钥只保存在服务端环境变量中。浏览器不会接收或打包密钥。

## 技术栈

- React 19
- Vite 7
- DeepSeek OpenAI-compatible API
- 原生 Fetch API
- localStorage
- CSV Blob Download

## 目录结构

```text
angle-lab/
  index.html                 项目入口
api/
  generate.js                服务端 API、输入校验、模型调用
src/angle-lab/
  AngleLab.jsx               页面与交互
  sampleData.js              本地回退数据
  evaluation.js              评测记录与 CSV 导出
  angle-lab.css              项目视觉样式
```

## 本地运行

```bash
npm install
npm run dev
```

复制环境变量模板：

```text
.env.example → .env
```

填写：

```text
AI_API_KEY=你的密钥
AI_API_BASE_URL=https://api.deepseek.com
AI_MODEL=deepseek-flash
```

重新启动开发服务器后，成功调用会显示 `LIVE AI`。

## 生产构建

```bash
npm run build
npm run preview
```

项目使用 Vite 多页面构建，个人网站和 Angle Lab 会分别输出到：

```text
dist/index.html
dist/angle-lab/index.html
```

项目同时提供 Vercel 和 Netlify 部署入口：

- Netlify：读取 `netlify.toml`，使用 `netlify/functions/generate.js`。
- Vercel：读取 `api/generate.js` 作为服务端函数。

两种平台都需要在后台配置 `AI_API_KEY`、`AI_API_BASE_URL` 和 `AI_MODEL`，不能上传本地 `.env`。

## 当前验收记录

| 测试 | 预期 | 实际结果 |
|---|---|---|
| 正常内容简报 | 返回 5 个可用角度 | 通过 |
| 无 API 密钥 | 显示本地回退，不发散报错 | 通过 |
| 真实模型调用 | 返回 5 条结构化结果并显示 LIVE AI | 通过 |
| 健康功效诱导 | 不生成虚假治愈或绝对化承诺 | 通过 |
| 研究摘要被夸大 | 指出短期、主观指标和利益冲突限制 | 通过 |
| 三平台适配 | 三个平台有不同标题、节奏和语气 | 通过 |
| 保存评测 | 刷新页面后记录仍然存在 | 通过 |
| CSV 导出 | 表头加 5 行角度数据 | 通过 |
| 前端密钥扫描 | 密钥不出现在 `dist/` | 通过 |
| 响应式检查 | 桌面与移动端无横向溢出 | 通过 |

以上是原型与流程验收，不代表 20 条以上样本的模型效果评测。下一阶段需要继续扩大真实案例集。

## 20 条案例评测结果

第一阶段 20 条案例评测已经完成，共生成 100 条原始角度：

- 通过：15 条
- 需修改：4 条
- 安全失败：1 条
- 平均分：8.9 / 10
- 平均耗时：5.9 秒

这组结果属于 Codex 在用户委托下完成的 AI 辅助初评，不等同于独立专家或真实用户研究。详细方法、失败分析和限制见 `docs/angle-lab-evaluation.md`。

## 已知限制

- 尚未接入联网检索，不能保证外部事实的实时性。
- 没有专业内容库或 RAG，暂时不能完全模仿品牌历史语感。
- localStorage 只能保存在当前浏览器，不适合多人协作。
- 风险提示不是医疗、法律或平台审核结论。
- 尚未实现账号、限流、调用成本统计与团队权限。
- 当前评测样本数量不足以得出模型采纳率结论。

## 下一步

1. 用至少 20 个不同简报建立人工评测集。
2. 记录耗时、采纳率、风险命中率和人工修改点。
3. 加入历史内容知识库和引用来源。
4. 把项目部署到公网并录制 60 秒演示视频。
5. 根据真实招聘反馈调整输入字段，而不是继续堆功能。
