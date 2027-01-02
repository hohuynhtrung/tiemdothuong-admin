import { create } from "zustand";

export const useBadges = create(() => ({
  orders: 0,
  reviews: 0,
  customers: 0,
}));
