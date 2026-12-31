import { create } from "zustand";

export const useChat = create(() => ({ socket: null, unread: 0, tick: 0 }));
export const bumpChat = () => useChat.setState((s) => ({ tick: s.tick + 1 }));
