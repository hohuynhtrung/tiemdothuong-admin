import { Suspense, useEffect } from "react";
import { Navigate, NavLink, Outlet } from "react-router";
import { api, refreshSession, run } from "../lib/api";
import { useAuth } from "../stores/auth";

const menu = [
  ["/", "Tổng quan"],
  ["/orders", "Đơn hàng"],
  ["/products", "Sản phẩm"],
  ["/catalog", "Danh mục, brand"],
  ["/customers", "Khách hàng"],
  ["/coupons", "Mã giảm giá"],
  ["/flash-sales", "Flash sale"],
];

export default function Layout() {
  const { user, ready, clear } = useAuth();

  useEffect(() => {
    refreshSession().catch(() => {});
  }, []);

  if (!ready) return <p className="p-10 text-center">Đang tải...</p>;
  if (user?.role !== "ADMIN") return <Navigate to="/login" replace />;

  const logout = () =>
    run(async () => {
      await api.post("/auth/logout");
      clear();
    }, "Đã đăng xuất");

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-brand-100 bg-white p-4 md:w-56 md:shrink-0 md:border-r print:hidden">
        <p className="mb-4 text-lg font-extrabold text-brand-700">
          Tiệm đồ thường
        </p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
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
            </NavLink>
          ))}
        </nav>
        <button
          onClick={logout}
          className="mt-4 px-3 text-sm font-semibold text-accent"
        >
          Đăng xuất
        </button>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8 print:p-0">
        <Suspense fallback={<p>Đang tải...</p>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
