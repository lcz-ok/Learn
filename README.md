# Language · 沉浸式学习平台

一个仓库，两个学习站点，共用同一套账号、XP 与云端进度：

- 语言站（LinguaVerse）：<https://lczl.bbroot.com>
- 数学站（MathVerse）：<https://lczm.bbroot.com>

## 语言学习 · LinguaVerse

免费学习英语、日语、韩语、法语、德语、西班牙语、意大利语、葡萄牙语、俄语。
每门语言内置 12,000+ 单词与 12,000+ 句子，难度分为 **小学 → 初中 → 高中 → 大学 → 高级交流** 五级，
提供词汇、语法、口语跟读、听力四大练习，网页、手机（Android APK）和电脑客户端共用同一账号与云端学习数据。

## 数学学习 · MathVerse

从 **初一** 一路学到 **高等数学**，共 8 个阶段、32 节核心课程，每节课包含：

- 概念讲解（为什么这样定义）
- 核心公式卡片（含适用条件）
- 例题精讲（逐步推导）
- 随堂练习（即时判分与解析）

阶段划分：初一 · 初二 · 初三 · 高一 · 高二 · 高三 · 高等数学 · 进阶专题。
进阶专题包含割圆术、莱布尼茨级数、马青公式与 Chudnovsky 算法，带你亲手把 π 算到小数点后几十位，以及欧拉公式 `e^{iπ} + 1 = 0`。

数学站路由：`/math`（课程地图）、`/math/:stageId`（阶段目录）、`/math/lesson/:lessonId`（课程页）。
在 `lczm.bbroot.com` 域名下访问根路径会直接进入数学专区。

## 仓库改名

本仓库的正式名称已从 `Learn` 改为 `Language`（`package.json` 的 `name` 字段同步修改）。
GitHub 网页端改名：仓库 **Settings → General → Repository name** 改为 `Language` 后保存，
GitHub 会自动把旧地址重定向到新地址。本地重新指向远端：

```bash
git remote set-url origin https://github.com/lcz-ok/Language
```

## 下载

- 最新版：<https://github.com/lcz-ok/Language/releases/latest>
- Android：LinguaVerse APK
- Windows：便携版 exe
- Linux：AppImage

## 本地运行

```bash
npm install
npm run dev      # 开发
npm run build    # 构建静态产物到 dist/
npm run lint     # 代码检查
```

自托管 API（账号与进度同步）：`npm run build && node server.mjs`

## 部署两个域名

两个站点使用同一份构建产物，靠域名分流首页：

1. 语言站 `lczl.bbroot.com`：GitHub Pages（仓库自带 `deploy.yml`，CNAME 已写入）。
2. 数学站 `lczm.bbroot.com`：在 Vercel 项目的 **Domains** 中添加该域名并配置 CNAME；
   或在 GitHub Pages 上另建一个发布仓库，把 `dist/` 与 `CNAME`（内容为 `lczm.bbroot.com`）推上去。
   GitHub Pages 每个仓库只支持一个自定义域名，因此两个域名不能共用同一个 Pages 仓库。

## 技术栈

React 19 · TypeScript · Vite · Tailwind CSS · Capacitor（Android）· Electron（桌面）
