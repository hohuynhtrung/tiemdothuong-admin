import { useEffect } from "react";
import { api } from "../lib/api";
import { createSocket } from "../lib/socket";
import { bumpChat, useChat } from "../stores/chat";

export function useAdminSocket(enabled) {
  const tick = useChat((s) => s.tick);

  useEffect(() => {
    if (!enabled) return;
    const { socket, close } = createSocket();
    socket.on("connect", bumpChat);
    socket.on("chat:message", bumpChat);
    socket.connect();
    useChat.setState({ socket });
    return () => {
      close();
      useChat.setState({ socket: null, unread: 0 });
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    api
      .get("/admin/chat/unread")
      .then(({ data }) => useChat.setState({ unread: data.count }))
      .catch(() => {});
  }, [enabled, tick]);
}
