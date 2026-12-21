import type { CapacitorConfig } from "@capacitor/cli";

// 同一个 Android 工程打两个包：
//   npm run build && npx cap sync android                   -> LinguaVerse 1.0（语言站）
//   npm run build:math && CAP_SITE=math npx cap sync android -> MathVerse 1.0（数学站）
// appId 必须在打包时同步替换，否则两个包会互相覆盖安装。
// 安装后直接加载线上站点，网站更新即同步，不需要重新发版。
const IS_MATH = process.env.CAP_SITE === "math";

const config: CapacitorConfig = {
  appId: IS_MATH ? "com.mathverse.app" : "com.linguaverse.app",
  appName: IS_MATH ? "MathVerse" : "LinguaVerse",
  webDir: "dist",
  server: {
    url: IS_MATH ? "https://lczm.bbroot.com" : "https://lczl.bbroot.com",
    cleartext: false,
  },
  android: {
    backgroundColor: "#0f1729",
  },
};

export default config;
