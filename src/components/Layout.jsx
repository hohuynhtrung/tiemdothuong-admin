import { Suspense, useEffect, useRef } from "react";
import { Navigate, NavLink, Outlet, useLocation } from "react-router";
import ConfirmHost from "./ConfirmHost";
import Logo from "./Logo";
import { api, refreshSession, run } from "../lib/api";
import { useAuth } from "../stores/auth";
import { confirm } from "../stores/confirm";
import { useAdminSocket } from "../hooks/useAdminSocket";
import { useChat } from "../stores/chat";

const menu = [
  ["/", "Tổng quan"],
  ["/orders", "Đơn hàng"],
  ["/products", "Sản phẩm"],
  ["/catalog", "Danh mục, brand"],
  ["/customers", "Khách hàng"],
  ["/coupons", "Mã giảm giá"],
  ["/flash-sales", "Flash sale"],
  ["/chat", "Chat"],
  ["/reviews", "Đánh giá"],
  ["/profile", "Tài khoản"],
];

export default function Layout() {
  const { user, ready, clear } = useAuth();
  const { pathname } = useLocation();
  const main = useRef(null);
  const unread = useChat((s) => s.unread);
  useAdminSocket(user?.role === "ADMIN");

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
        <Logo className="mb-4 text-base!" />
        <nav className="flex gap-1 overflow-x-auto md:min-h-0 md:flex-1 md:flex-col md:overflow-y-auto">
          {menu.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `shrink-0 rounded-xl px-3 py-2 text-sm font-medium ${isActive ? "bg-brand-500 text-white" : "hover:bg-brand-50"}`
              }
            >
              {label}
              {to === "/chat" && unread > 0 && (
                <span className="ml-2 rounded-full bg-accent px-2 text-xs text-white">
                  {unread}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-brand-100 pt-3 md:flex-col md:items-start">
          <p
            className="max-w-full truncate text-sm text-ink/60"
            title={user.email}
          >
            {user.email}
          </p>
          <button
            onClick={logout}
            className="shrink-0 text-sm font-semibold text-accent"
          >
            Đăng xuất
          </button>
        </div>
      </aside>
      <main
        ref={main}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 md:p-8 print:overflow-visible print:p-0"
      >
        <Suspense fallback={<p>Đang tải...</p>}>
          <Outlet />
        </Suspense>
      </main>
      <ConfirmHost />
    </div>
  );
}
