import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Login, Register } from "./pages/Auth";
import { Dashboard } from "./pages/Dashboard";
import { Courses } from "./pages/Courses";
import { CourseDetail } from "./pages/CourseDetail";
import { LessonPage } from "./pages/LessonPage";
import { Community } from "./pages/Community";
import { Achievements } from "./pages/Achievements";
import { Profile } from "./pages/Profile";
import { LearningPathPage } from "./pages/LearningPath";
import { AdminUsers } from "./pages/AdminUsers";
import { MathHome } from "./pages/MathHome";
import { MathStagePage } from "./pages/MathStage";
import { MathLessonPage } from "./pages/MathLesson";
import { MathAdmin } from "./pages/MathAdmin";
import { ACTIVE_SITE, IS_DEV_HOST, IS_FIXED_BUILD, crossSiteUrl } from "./lib/site";
import type { SiteKind } from "./lib/site";
import type { ReactNode } from "react";

/**
 * Runtime router basename. Works on any host (root domain OR GitHub Pages
 * sub-path) automatically by reading <base href="…"> that Vite injects at
 * build time from the `base` / `VITE_BASE` config.
 */
const BASENAME = (import.meta.env.BASE_URL || "/").replace(/\/$/, "") || "/";

/**
 * 两个独立站点：lczl.bbroot.com 只放语言站，lczm.bbroot.com 只放数学站。
 * 访问不属于当前域名的路径时，整页跳到对应域名，避免内容混在一起。
 * 本地开发（localhost）与 App 包（构建时固定站点）两个站的路由都放行，
 * 因为 App 内跳外站会直接跳出应用。
 */
const MATH_ALLOWED = ACTIVE_SITE === "math" || IS_DEV_HOST || IS_FIXED_BUILD;
const LANGUAGE_ALLOWED = ACTIVE_SITE === "language" || IS_DEV_HOST || IS_FIXED_BUILD;

function CrossSiteRedirect({ to }: { to: SiteKind }) {
  useEffect(() => {
    const { pathname, search, hash } = window.location;
    window.location.replace(crossSiteUrl(to, `${pathname}${search}${hash}`));
  }, [to]);

  const isMath = to === "math";
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 text-5xl">{isMath ? "π" : "🌐"}</div>
      <p className="text-lg font-bold">正在前往{isMath ? "数学站" : "语言站"}…</p>
      <p className="mt-1 text-sm text-slate-400">{SITE_LABEL[to]}</p>
      <a href={crossSiteUrl(to, typeof window === "undefined" ? "/" : window.location.pathname)} className="btn-soft mt-5">
        没有自动跳转？点这里
      </a>
    </div>
  );
}

const SITE_LABEL: Record<SiteKind, string> = {
  language: "lczl.bbroot.com · LinguaVerse 语言学习",
  math: "lczm.bbroot.com · MathVerse 数学学习",
};

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, logout } = useApp();
  // Not logged in -> go to login
  if (!user) return <Navigate to="/login" replace />;
  // Banned during session -> force logout and go to login
  if (user.banned) {
    logout();
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

// Admin-only route guard
function RequireAdmin({ children }: { children: ReactNode }) {
  const { user } = useApp();
  if (!user?.isAdmin) return <Navigate to="/app/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  useEffect(() => {
    // 数学站使用黄色主题背景
    document.body.classList.toggle("site-math", ACTIVE_SITE === "math");
  }, []);

  return (
    <AppProvider>
      <BrowserRouter basename={BASENAME}>
        <Routes>
          <Route path="/" element={ACTIVE_SITE === "math" ? <MathHome /> : <Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/math" element={MATH_ALLOWED ? <MathHome /> : <CrossSiteRedirect to="math" />} />
          <Route
            path="/math/lesson/:lessonId"
            element={MATH_ALLOWED ? <RequireAuth><MathLessonPage /></RequireAuth> : <CrossSiteRedirect to="math" />}
          />
          <Route path="/math/admin/users" element={MATH_ALLOWED ? <MathAdmin /> : <CrossSiteRedirect to="math" />} />
          <Route
            path="/math/:stageId"
            element={MATH_ALLOWED ? <RequireAuth><MathStagePage /></RequireAuth> : <CrossSiteRedirect to="math" />}
          />
          <Route
            path="/app"
            element={
              LANGUAGE_ALLOWED ? (
                <RequireAuth>
                  <Layout />
                </RequireAuth>
              ) : (
                <CrossSiteRedirect to="language" />
              )
            }
          >
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/:courseId" element={<CourseDetail />} />
            <Route path="lesson/:lessonId" element={<LessonPage />} />
            <Route path="path" element={<LearningPathPage />} />
            <Route path="community" element={<Community />} />
            <Route path="achievements" element={<Achievements />} />
            <Route path="profile" element={<Profile />} />
            <Route
              path="admin/users"
              element={
                <RequireAdmin>
                  <AdminUsers />
                </RequireAdmin>
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
