import { useState } from "react";
import { NavLink, useLocation } from "react-router";
import { useChat } from "../stores/chat";
import { useBadges } from "../stores/badges";

const groups = [
  { items: [["/", "Tổng quan"]] },
  {
    title: "Bán hàng",
    items: [
      ["/orders", "Đơn hàng"],
      ["/coupons", "Mã giảm giá"],
      ["/flash-sales", "Flash sale"],
    ],
  },
  {
    title: "Hàng hóa",
    items: [
      ["/products", "Sản phẩm"],
      ["/catalog", "Danh mục và brand"],
      ["/reviews", "Đánh giá"],
    ],
  },
  {
    title: "Khách hàng",
    items: [
      ["/customers", "Danh sách khách"],
      ["/chat", "Chat"],
    ],
  },
  { title: "Hệ thống", items: [["/profile", "Tài khoản"]] },
];

const Count = ({ value }) =>
  value > 0 && (
    <span className="ml-auto rounded-full bg-accent px-2 text-xs font-bold text-white">
      {value}
    </span>
  );

export default function SidebarNav() {
  const [closed, setClosed] = useState([]);
  const { pathname } = useLocation();
  const unread = useChat((s) => s.unread);
  const badges = useBadges();
  const counts = {
    "/orders": badges.orders,
    "/reviews": badges.reviews,
    "/customers": badges.customers,
    "/chat": unread,
  };

  const toggle = (title) =>
    setClosed((list) =>
      list.includes(title) ? list.filter((t) => t !== title) : [...list, title],
    );

  return (
    <nav className="space-y-2">
      {groups.map(({ title, items }) => {
        const open = !closed.includes(title);
        const active = items.some(
          ([to]) => to !== "/" && pathname.startsWith(to),
        );

        return (
          <div
            key={title ?? "home"}
            className={title ? "border-t border-brand-100 pt-2" : ""}
          >
            {title && (
              <button
                onClick={() => toggle(title)}
                aria-expanded={open}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wide hover:bg-brand-50 ${
                  !open && active ? "text-accent" : "text-ink/50"
                }`}
              >
                {title}
                {!open && (
                  <Count
                    value={items.reduce(
                      (sum, [to]) => sum + (counts[to] ?? 0),
                      0,
                    )}
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`ml-auto text-base transition-transform ${open ? "rotate-90" : ""}`}
                >
                  ›
                </span>
              </button>
            )}
            {open && (
              <div className="mt-1 space-y-1">
                {items.map(([to, label]) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === "/"}
                    className={({ isActive }) =>
                      `flex items-center rounded-xl px-3 py-2 text-sm font-medium ${isActive ? "bg-brand-500 text-white" : "hover:bg-brand-50"}`
                    }
                  >
                    {label}
                    <Count value={counts[to]} />
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
