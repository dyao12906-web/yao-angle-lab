# 姚端 · AI 应用与游戏运营作品集

[主站](https://yao-angle-lab.netlify.app/) · [静态备份](https://dyao12906-web.github.io/yao-angle-lab/) · [评测记录](docs/angle-lab-evaluation.md) · [恢复与发布](docs/recovery.md)

我从健康消费品内容和海外玩家反馈中选取问题，用 AI 编程工具辅助搭建可交互的原型。建议先试 Angle Lab，再看一次失败案例如何影响审核设计。

## Angle Lab

[打开选题工作台](https://yao-angle-lab.netlify.app/angle-lab/) · [功能说明](angle-lab/README.md) · [前端](src/angle-lab/) · [服务端](api/generate.js)

![选题工作台界面](public/angle-lab-preview.png)

1. 用公开资料填写产品、目标用户、痛点、平台和参考资料。
2. 查看五个选题的切入点、理由和风险，逐条保留或淘汰。初始演示和请求失败后的本地示例均有标记。
3. 保存评测后导出 CSV。浏览器只保留最近 100 次保存记录，每次最多对应五行选题，清理浏览器会丢失。

2026-12-08 的 20 组内部案例中，AI 辅助初评结果为 15 组通过、4 组需改、1 组安全失败。C11 暴露出补写配方和虚构背书的问题。12 月 16 日增加提示约束和必填字段校验。历史分数未因这次改动更新。结构测试不能证明内容真实。

## GamePulse · 新用户体验研究

[交互研究页](https://dyao12906-web.github.io/yao-angle-lab/gamepulse/) · [页面与计算逻辑](public/gamepulse/index.html)

比较两款产品 707 条同期评价的主题分布。切换星级可观察 31 条新手相关反馈如何分布。四条高星案例为 AI 初筛，未独立人工复核。下半页可调节报名人数、带教人数和每人名额，估算容量。未开展线上实验。公开版不含评论原文和账户标识。

## 游戏实验

| 入口 | 体验重点 |
| --- | --- |
| [Memory Inn](https://yao-angle-lab.netlify.app/memory-inn/) | 选择、线索与第二夜对话 |
| [草木江湖](https://yao-angle-lab.netlify.app/herb-jianghu/) | 种植、访客与章节节奏 |
| [Greyline](https://yao-angle-lab.netlify.app/greyline/) · [3D](https://yao-angle-lab.netlify.app/greyline-3d/) | 俯视角和第一人称的空间感 |

## 本地运行

使用 Node.js 22.12+ 或 24。安装后即能体验本地示例。

~~~sh
npm ci
node --test tests/angle.test.js
npm run dev
~~~

生产构建使用 npm run build。修改个人经历请编辑 [src/content.js](src/content.js)。模型参数在服务端读取，配置项参考 [.env.example](.env.example)。请勿提交密钥、真实用户资料或私下的求职材料。
