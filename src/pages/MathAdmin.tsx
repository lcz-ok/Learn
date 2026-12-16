import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { AdminUsers } from "./AdminUsers";

/**
 * 数学站管理员后台。数学站与语言站共用同一套账号，
 * 因此这里的管理员就是语言站那个管理员（同一个账号、同一个密码），
 * 用户管理页面直接复用 AdminUsers，只是换成数学站的导航外壳。
 */
export function MathAdmin() {
  const { user, logout } = useApp();

  useEffect(() => {
    document.title = "MathVerse · 用户管理";
  }, []);

  if (!user) return <Navigate to="/login" replace />;

  if (!user.isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="card max-w-md p-8 text-center">
          <div className="text-4xl">🔒</div>
          <h1 className="mt-4 text-xl font-black">仅管理员可访问</h1>
          <p className="mt-2 text-sm text-slate-400">当前账号没有管理员权限，请用管理员账号登录。</p>
          <Link to="/math" className="btn-primary mt-6 inline-flex">返回数学首页</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/math" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-lg shadow-glow">
              π
            </div>
            <span className="text-lg font-extrabold">MathVerse</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/math" className="btn-ghost">课程地图</Link>
            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm sm:flex">
              <span>{user.avatar}</span>
              <span className="max-w-[7rem] truncate font-semibold">{user.name}</span>
            </span>
            <button onClick={logout} className="btn-ghost">退出</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <AdminUsers />
      </main>
    </div>
  );
}
