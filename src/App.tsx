import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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
import type { ReactNode } from "react";

/**
 * Runtime router basename. Works on any host (root domain OR GitHub Pages
 * sub-path) automatically by reading <base href="…"> that Vite injects at
 * build time from the `base` / `VITE_BASE` config.
 */
const BASENAME = (import.meta.env.BASE_URL || "/").replace(/\/$/, "") || "/";

/**
 * 数学站使用独立域名 lczm.bbroot.com，但和语言站共用同一份构建产物。
 * 在这个域名下访问根路径时直接进入数学专区。
 */
const IS_MATH_HOST = typeof window !== "undefined" && /^lczm\./i.test(window.location.hostname);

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
  return (
    <AppProvider>
      <BrowserRouter basename={BASENAME}>
        <Routes>
          <Route path="/" element={IS_MATH_HOST ? <MathHome /> : <Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/math" element={<MathHome />} />
          <Route path="/math/lesson/:lessonId" element={<MathLessonPage />} />
          <Route path="/math/:stageId" element={<MathStagePage />} />
          <Route
            path="/app"
            element={
              <RequireAuth>
                <Layout />
              </RequireAuth>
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
