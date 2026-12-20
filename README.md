# Language · 两个独立学习站点

一个仓库，两个互不混杂的站点，账号与云端进度通用：

| 站点 | 域名 | 内容 |
| --- | --- | --- |
| 语言站 LinguaVerse | <https://lczl.bbroot.com> | 只展示语言课程与学习中心 |
| 数学站 MathVerse | <https://lczm.bbroot.com> | 只展示数学课程，根路径直接是数学首页 |

域名由代码自动识别（[site.ts](src/lib/site.ts)）：

- 打开 `lczl.bbroot.com` 只会进入语言站，访问 `/math` 会整页跳转到 `lczm.bbroot.com`。
- 打开 `lczm.bbroot.com` 只会进入数学站，访问 `/app` 会整页跳转到 `lczl.bbroot.com`。
- 两个站都没有指向对方站内页面的入口，只有登录 / 注册页按当前域名显示对应品牌。
- 本地 `localhost` 调试时两个站的路由同时放行，方便预览。

## 语言学习 · LinguaVerse

免费学习英语、日语、韩语、法语、德语、西班牙语、意大利语、葡萄牙语、俄语。
每门语言内置 12,000+ 单词与 12,000+ 句子，难度分为 **小学 → 初中 → 高中 → 大学 → 高级交流** 五级，
提供词汇、语法、口语跟读、听力四大练习，网页、手机（Android APK）和电脑客户端共用同一账号与云端学习数据。

## 数学学习 · MathVerse

从 **初一** 一路学到 **高等数学**，共 8 个阶段、48 节核心课程，每节课包含：

- 概念讲解（为什么这样定义）
- 核心公式卡片（含适用条件）
- 例题精讲（逐步推导）
- 随堂练习（即时判分与解析）

阶段划分：初一 · 初二 · 初三 · 高一 · 高二 · 高三 · 高等数学 · 进阶专题。
进阶专题包含割圆术、莱布尼茨级数、马青公式与 Chudnovsky 算法，带你亲手把 π 算到小数点后几十位，以及欧拉公式 `e^{iπ} + 1 = 0`。

数学站路由：`/math`（课程地图）、`/math/:stageId`（阶段目录）、`/math/lesson/:lessonId`（课程页）、`/math/admin/users`（管理员用户管理）。
在 `lczm.bbroot.com` 域名下访问根路径会直接进入数学站，登录后自动回到数学首页。

## 账号体系（两站独立）

- 语言站与数学站的账号**完全独立**：同一个邮箱需要分别注册两次，学习进度与 XP 也各站独立。
- 注册时需要点击「发送验证码」，输入发到邮箱的 6 位验证码（10 分钟内有效，60 秒内不可重发）。
- 管理员账号在两站各有一套，同一个邮箱与密码可在两站分别登录管理后台。
- 注册过的邮箱不能在同一站重复注册，注册页会提示「该邮箱已在本站注册」并给出「去登录」入口。
- 验证码通过 163 SMTP 发送，服务器需要配置 `SMTP_USER` 与 `SMTP_PASS`（163 授权码），
  配置见 [.env.example](.env.example)，`npm run serve` 会读取本地 `.env`。

## 仓库改名

本仓库的正式名称已从 `Learn` 改为 `Language`（`package.json` 的 `name` 字段同步修改）。
GitHub 网页端改名：仓库 **Settings → General → Repository name** 改为 `Language` 后保存，
GitHub 会自动把旧地址重定向到新地址。本地重新指向远端：

```bash
git remote set-url origin https://github.com/lcz-ok/Language
```

## 下载

- 最新版：<https://github.com/lcz-ok/Language/releases/latest>
- Android：`LinguaVerse-*.apk`（语言站）、`MathVerse-*.apk`（数学站）
- Windows：两个站各一个便携版 exe
- Linux：两个站各一个 AppImage

## 本地运行

```bash
npm install
npm run dev        # 开发
npm run build      # 构建语言站（也用于打包 LinguaVerse App）
npm run build:math # 构建数学站（固定站点为 MathVerse，打包数学 App 用）
npm run lint       # 代码检查
```

### 打两个 App

```bash
# 语言站
npm run build
npx cap sync android
cd android && ./gradlew assembleRelease

# 数学站（构建时固定站点，appId 换成 com.mathverse.app，桌面名字为 MathVerse）
npm run build:math
CAP_SITE=math npx cap sync android
CAP_APP_ID=com.mathverse.app CAP_APP_NAME=MathVerse ./gradlew -p android assembleRelease
```

桌面端：`desktop/` 是 LinguaVerse，`desktop-math/` 是 MathVerse，各自 `npm install` 后
`npm run dist:win` / `npm run dist:linux` 即可。标签推送 `v*` 时
[release.yml](.github/workflows/release.yml) 会自动构建两个 APK 与两套桌面安装包。

自托管 API（账号与进度同步）：`npm run build && node server.mjs`

## 部署两个域名（DNSHE）

代码是同一份构建产物，但要保证两个域名都能打开、且各自进入自己的站。两个域名都在 DNSHE 注册，需要在 DNSHE 后台添加解析记录。

### 先看：为什么一个能开、一个打不开

- 打开网站必须要 **CNAME（或 A）记录**。`TXT` 记录只是文本，浏览器不会拿它当服务器地址，
  所以只配了 `TXT` 的域名一定是 `DNS_PROBE_FINISHED_NXDOMAIN`（域名解析不到）。
- 同一个主机记录（`@`）不能同时存在 `TXT` 和 `CNAME`：CNAME 要求该名字下只有它一条记录，
  两条并存时 CNAME 会被丢弃，结果同样是打不开。**先把 `TXT` 那条删掉**，只留 CNAME。

### 方案 A：Vercel（推荐，一个项目挂两个域名）

1. Vercel 项目 **Domains** 里同时添加 `lczl.bbroot.com` 和 `lczm.bbroot.com`。
2. 在 DNSHE 添加两条记录：

| 主机记录 | 类型 | 记录值 |
| --- | --- | --- |
| `lczl` | CNAME | `cname.vercel-dns.com` |
| `lczm` | CNAME | `cname.vercel-dns.com` |

### 方案 B：GitHub Pages（需要两个发布仓库）

GitHub Pages 每个仓库只能绑定一个自定义域名。两个域名可以指向同一个 `lcz-ok.github.io`，
但服务器只会按 **哪个仓库声明了这个域名** 来返回内容：`lczm` 指向 `lcz-ok.github.io`
时，Pages 发现当前仓库声明的域名是 `lczl.bbroot.com`，会把访问 301 跳回 `lczl`。
所以数学站必须有自己的发布仓库：

1. 语言站：继续用本仓库的 `deploy.yml`，CNAME 已写入 `lczl.bbroot.com`。
2. 数学站：另建一个发布仓库（例如 `lcz-ok/Math`），把 `npm run build:math` 的 `dist/` 推上去，
   并在根目录放一个内容为 `lczm.bbroot.com` 的 `CNAME` 文件，仓库 Settings → Pages 选该分支。
3. DNSHE 解析：

| 主机记录 | 类型 | 记录值 |
| --- | --- | --- |
| `lczl` | CNAME | `lcz-ok.github.io` |
| `lczm` | CNAME | `lcz-ok.github.io` |

> 改完 DNS 一般几分钟生效，可用 `nslookup lczm.bbroot.com` 确认能查到 CNAME。
> 记录类型必须是 CNAME，不能是 TXT。

无论用哪种方案，部署后打开两个域名应分别看到 LinguaVerse 和 MathVerse，且页面互不串站。

## 技术栈

React 19 · TypeScript · Vite · Tailwind CSS · Capacitor（Android）· Electron（桌面）
