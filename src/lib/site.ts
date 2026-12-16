// 两个独立站点共用一份构建产物：
//   lczl.bbroot.com -> 语言站 LinguaVerse
//   lczm.bbroot.com -> 数学站 MathVerse
// 按访问域名决定当前站点，跨站链接一律跳转到对方域名，避免两个站内容混在一起。
// 打包成手机 / 电脑 App 时页面跑在 localhost，没有域名可判断，
// 因此用 VITE_SITE 在构建时固定站点（见 .env.math 与 npm run build:math）。

export type SiteKind = "language" | "math";

const BUILD_SITE = import.meta.env.VITE_SITE as SiteKind | undefined;

/** App 包是否在构建时写死了站点 */
export const IS_FIXED_BUILD = BUILD_SITE === "math" || BUILD_SITE === "language";

export const SITE_HOSTS: Record<SiteKind, string> = {
  language: "lczl.bbroot.com",
  math: "lczm.bbroot.com",
};

function currentHost(): string {
  return typeof window === "undefined" ? "" : window.location.hostname;
}

/** 本地开发 / 局域网调试时两个站的路由都放行，方便预览 */
export const IS_DEV_HOST = (() => {
  const host = currentHost();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.startsWith("192.168.") ||
    host.startsWith("10.")
  );
})();

export const IS_MATH_HOST = /^lczm\./i.test(currentHost());

export const ACTIVE_SITE: SiteKind =
  BUILD_SITE === "math" || BUILD_SITE === "language" ? BUILD_SITE : IS_MATH_HOST ? "math" : "language";

/** 本站首页：数学站是 /math 页面，语言站是根路径 */
export const SITE_HOME = ACTIVE_SITE === "math" ? "/math" : "/";

/** 生成另一个站点的完整地址，path 直接拼接当前路径 */
export function crossSiteUrl(target: SiteKind, path = "/"): string {
  return `https://${SITE_HOSTS[target]}${path}`;
}
