import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Button, Card, Title, input } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { api } from "../lib/api";
import { dateTime } from "../lib/format";
import { bumpChat, useChat } from "../stores/chat";

function Thread({ customer }) {
  const customerId = customer.id;
  const phone = customer.phone ?? customer.addresses[0]?.phone;
  const socket = useChat((s) => s.socket);
  const tick = useChat((s) => s.tick);
  const { data } = useFetch(
    `/admin/chat/conversations/${customerId}/messages?t=${tick}`,
  );
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const end = useRef(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
    if (data?.some((m) => !m.fromAdmin && !m.readAt)) {
      api
        .patch(`/admin/chat/conversations/${customerId}/read`)
        .then(bumpChat)
        .catch(() => {});
    }
  }, [data, customerId]);

  function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending || !socket) return;
    setSending(true);
    socket.timeout(8000).emit("chat:send", { body, customerId }, (err, res) => {
      setSending(false);
      if (err || res.error)
        return toast.error(res?.error ?? "Mất kết nối, thử lại sau");
      setText("");
    });
  }

  return (
    <Card className="flex h-[70vh] flex-col p-0!">
      <div className="flex-1 space-y-2 overflow-y-auto p-4 text-sm">
        <div className="border-b border-brand-100 p-4 text-sm">
          <p className="font-bold">{customer.fullName}</p>
          <p className="text-ink/60">
            Email: {customer.email} | SĐT: {phone ?? "Chưa có"}
          </p>
        </div>
        {data?.map((m) => (
          <div
            key={m.id}
            className={`w-fit max-w-[75%] rounded-2xl p-3 ${m.fromAdmin ? "ml-auto bg-brand-500 text-white" : "bg-brand-50"}`}
          >
            <p className="whitespace-pre-wrap wrap-break-word">{m.body}</p>
            <p className="mt-1 text-[11px] opacity-70">
              {dateTime(m.createdAt)}
            </p>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form
        onSubmit={send}
        className="flex gap-2 border-t border-brand-100 p-3"
      >
        <input
          value={text}
          maxLength={1000}
          onChange={(e) => setText(e.target.value)}
          placeholder="Trả lời khách"
          className={`${input} min-w-0 flex-1`}
        />
        <Button disabled={sending}>Gửi</Button>
      </form>
    </Card>
  );
}

export default function Chat() {
  const tick = useChat((s) => s.tick);
  const { data } = useFetch(`/admin/chat/conversations?t=${tick}`);
  const [selected, setSelected] = useState(null);

  return (
    <>
      <Title>Chat với khách</Title>
      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Card className="max-h-[70vh] overflow-y-auto p-2!">
          {data?.length === 0 && (
            <p className="p-3 text-sm">Chưa có hội thoại.</p>
          )}
          {data?.map((c) => (
            <button
              key={c.customerId}
              onClick={() => setSelected(c.customerId)}
              className={`block w-full rounded-xl p-3 text-left text-sm ${selected === c.customerId ? "bg-brand-100" : "hover:bg-brand-50"}`}
            >
              <span className="flex justify-between gap-2 font-bold">
                <span className="truncate">{c.customer.fullName}</span>
                {c.unread > 0 && (
                  <span className="rounded-full bg-accent px-2 text-xs text-white">
                    {c.unread}
                  </span>
                )}
              </span>
              <span className="block truncate text-ink/60">
                {c.fromAdmin && "Bạn: "}
                {c.body}
              </span>
            </button>
          ))}
        </Card>
        {(() => {
          const current = data?.find((c) => c.customerId === selected);
          return current ? (
            <Thread key={selected} customer={current.customer} />
          ) : (
            <Card>Chọn một hội thoại để trả lời.</Card>
          );
        })()}
      </div>
    </>
  );
}
