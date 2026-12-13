# LinguaVerse · 沉浸式多语种学习平台

在线访问：<https://lczl.bbroot.com>

免费学习英语、日语、韩语、法语、德语、西班牙语、意大利语、葡萄牙语、俄语。
每门语言内置 12,000+ 单词与 12,000+ 句子，难度分为 **小学 → 初中 → 高中 → 大学 → 高级交流** 五级，
提供词汇、语法、口语跟读、听力四大练习，网页、手机（Android APK）和电脑客户端共用同一账号与云端学习数据。

## 下载

- 最新版：<https://github.com/lcz-ok/Learn/releases/latest>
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

## 技术栈

React 19 · TypeScript · Vite · Tailwind CSS · Capacitor（Android）· Electron（桌面）
