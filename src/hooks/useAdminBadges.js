import { useEffect } from "react";
import { api } from "../lib/api";
import { useBadges } from "../stores/badges";

const KEY = "admin-seen";
const SECTIONS = ["orders", "reviews", "customers"];

function readSeen() {
  const now = new Date().toISOString();
  const fallback = { orders: now, reviews: now, customers: now };
  try {
    const saved = { ...fallback, ...JSON.parse(localStorage.getItem(KEY)) };
    localStorage.setItem(KEY, JSON.stringify(saved));
    return saved;
  } catch {
    return fallback;
  }
}

function markSeen(section) {
  if (!section) return;
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ ...readSeen(), [section]: new Date().toISOString() }),
    );
  } catch {
    // trình duyệt chặn lưu trữ thì bỏ qua
  }
}

export function useAdminBadges(enabled, pathname) {
  useEffect(() => {
    if (!enabled) return;
    const section = SECTIONS.find((s) => pathname.startsWith(`/${s}`));
    let active = true;

    function load() {
      markSeen(section); // đang xem mục nào thì mục đó coi như đã đọc
      api
        .get("/admin/badges", { params: readSeen() })
        .then(
          ({ data }) =>
            active &&
            useBadges.setState(section ? { ...data, [section]: 0 } : data),
        )
        .catch(() => {});
    }

    load();
    const timer = setInterval(load, 30_000);
    return () => {
      active = false;
      clearInterval(timer);
      markSeen(section);
    };
  }, [enabled, pathname]);
}
