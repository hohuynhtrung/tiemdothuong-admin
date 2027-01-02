import { Suspense, useEffect, useRef, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import ConfirmHost from "./ConfirmHost";
import Logo from "./Logo";
import SidebarNav from "./SidebarNav";
import { useAdminSocket } from "../hooks/useAdminSocket";
import { api, refreshSession, run } from "../lib/api";
import { useAuth } from "../stores/auth";
import { confirm } from "../stores/confirm";
import { useAdminBadges } from "../hooks/useAdminBadges";

export default function Layout() {
  const { user, ready, clear } = useAuth();
  const { pathname, key } = useLocation();
  const [menuAt, setMenuAt] = useState(null);
  const main = useRef(null);
  const menuOpen = menuAt === key; // chuyển trang thì menu mobile tự đóng
  useAdminSocket(user?.role === "ADMIN");
  useAdminBadges(user?.role === "ADMIN", pathname);

  useEffect(() => {
    refreshSession().catch(() => {});
  }, []);
  useEffect(() => {
    main.current?.scrollTo(0, 0);
  }, [pathname]);

  if (!ready) return <p className="p-10 text-center">Đang tải...</p>;
  if (user?.role !== "ADMIN") return <Navigate to="/login" replace />;

  async function logout() {
    const ok = await confirm({
      title: "Đăng xuất?",
      message: "Bạn có muốn đăng xuất khỏi trang quản trị không?",
      confirmText: "Đăng xuất",
    });
    if (!ok) return;
    await run(async () => {
      await api.post("/auth/logout");
      clear();
    }, "Đã đăng xuất");
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden md:flex-row print:block print:h-auto print:overflow-visible">
      <aside className="flex shrink-0 flex-col border-b border-brand-100 bg-white p-4 md:w-60 md:border-b-0 md:border-r print:hidden">
        <div className="flex items-center justify-between">
          <Logo className="text-base!" />
          <button
            onClick={() => setMenuAt(menuOpen ? null : key)}
            aria-expanded={menuOpen}
            className="text-sm font-semibold text-brand-700 md:hidden"
          >
            {menuOpen ? "Đóng" : "Menu"}
          </button>
        </div>

        <div
          className={`${menuOpen ? "flex" : "hidden"} mt-4 max-h-[70dvh] flex-col md:flex md:max-h-none md:min-h-0 md:flex-1`}
        >
          <div className="min-h-0 flex-1 overflow-y-auto">
            <SidebarNav />
          </div>
          <div className="mt-3 border-t border-brand-100 pt-3">
            <p className="truncate text-sm text-ink/60" title={user.email}>
              {user.email}
            </p>
            <button
              onClick={logout}
              className="mt-1 text-sm font-semibold text-accent"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </aside>

      <main
        ref={main}
        className="relative min-h-0 min-w-0 flex-1 overflow-y-auto p-4 md:p-8 print:overflow-visible print:p-0"
      >
        <Suspense fallback={<p>Đang tải...</p>}>
          <Outlet />
        </Suspense>
      </main>
      <ConfirmHost />
    </div>
  );
}
