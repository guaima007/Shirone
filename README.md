# 領域展開

这里是我的个人博客源码。我在博客里整理考研复习时容易想错的题，也记录嵌入式项目里实际做过的设计和调试。数模电笔记按章节归档，方便考前从题目翻回公式、真值表和接线图。

[访问博客](https://www.ymhzone.xyz/blog/) · [数模电归档](https://www.ymhzone.xyz/blog/circuits/) · [全部文章](https://www.ymhzone.xyz/archive/)

## 从这些文章读起

| 方向 | 文章 | 内容 |
| --- | --- | --- |
| 数电 · 组合逻辑 | [74LS139 译码器例题](posts/74ls139-decoder-logic.md) | 从真值表写最小项，比较两门直接实现与三门 3–8 译码扩展 |
| 数电 · 时序逻辑 | [74LS161 同步级联与分频](posts/74ls161-counter-frequency-divider.md) | 从预置数和终值求计数进制，再看进位怎样驱动触发器 |
| 模电 · 集成运放 | [运放线性区与非线性区](posts/op-amp-linear-nonlinear.md) | 判断虚短和虚断各自适用的条件 |
| 项目实战 | [Fisheries 智慧循环水养殖监测终端](site-content/src/content/posts/fisheries-esp32-2026.md) | 记录双 ESP32-S3 的分工、水质监测和保护逻辑 |

![74LS139 三门扩展接线图，标出两组使能、地址引脚和输出与非门](figures/74ls139-three-gates.svg)

正文中的公式和图示可在博客里查看。博客和归档需登录，828 专业课错题导出仅向站长账号开放。

## 源码放在哪里

| 路径 | 用途 |
| --- | --- |
| [`posts/`](posts/) | 数模电复习文章及其分类标签 |
| [`figures/`](figures/) | 接线图、波形图和例题配图 |
| [`site-content/`](site-content/) | 早期项目文章、独立页面、设备资料及对应图片 |
| [`circuits.astro`](circuits.astro) | 数模电归档的章节与分组 |
| [`membership/`](membership/) | 登录、访问控制及其测试 |
| [`build-release.mjs`](build-release.mjs) | 获取固定版本的上游主题，合入本站内容并生成 `shirone-output/` |
| [`vercel.json`](vercel.json) | Vercel 构建和部署配置 |

## 更新与发布

1. 在 `posts/` 更新文章。数模电文章使用 `数电` 或 `模电` 分类，并添加对应的章节标签，归档页会自动收录。
2. 将配图放到 `figures/`。发布脚本会把 WebP 和 SVG 复制到站点的 `/images/posts/circuit-diagrams/`。
3. 发布时使用站点已配置的 Vercel 项目。完整构建会校验归档入口、文章路由、配图和公式，并依赖该项目的登录配置及资源访问权限。

本地可用下面的命令运行访问控制测试。

```bash
node --test membership/access.test.mjs
```

## 主题与许可

本站基于 [LyraVoid/Shirone](https://github.com/LyraVoid/Shirone)。代码许可见 [Apache-2.0](LICENSE) 与 [MIT](LICENSE.MIT)。文章与配图的授权以对应作品的署名和声明为准。
