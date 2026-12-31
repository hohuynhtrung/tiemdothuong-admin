import { useState } from "react";
import { useParams } from "react-router";
import Invoice from "../components/Invoice";
import { Button, Card, Title, input } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { api, run } from "../lib/api";
import { PAYMENT, STATUS, dateTime, vnd } from "../lib/format";
import { confirm } from "../stores/confirm";

export default function OrderDetail() {
  const { code } = useParams();
  const { data: order, error, reload } = useFetch(`/admin/orders/${code}`);
  const [busy, setBusy] = useState(false);

  if (error) return <p className="text-accent">{error}</p>;
  if (!order || order.code !== code) return <p>Đang tải...</p>;

  async function act(path, body, message) {
    setBusy(true);
    await run(() => api.patch(`/admin/orders/${code}/${path}`, body), message);
    reload();
    setBusy(false);
  }

  async function changeStatus(status) {
    if (status === "CANCELLED") {
      const ok = await confirm({
        title: "Hủy đơn?",
        message: `Bạn có muốn hủy đơn ${code} không?`,
        confirmText: "Hủy đơn",
      });
      if (!ok) return;
    }
    act("status", { status }, "Đã cập nhật trạng thái");
  }
  function saveNote(e) {
    e.preventDefault();
    act(
      "note",
      { adminNote: new FormData(e.currentTarget).get("adminNote") },
      "Đã lưu ghi chú",
    );
  }

  const a = order.shippingAddress;

  return (
    <>
      <div className="space-y-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Title>Đơn {order.code}</Title>
          <Button variant="outline" onClick={() => window.print()}>
            In hóa đơn
          </Button>
        </div>

        <Card>
          <p className="font-bold">
            {STATUS[order.status]}, {PAYMENT[order.paymentStatus]} (
            {order.paymentMethod})
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {order.nextStatuses.map((s) => (
              <Button
                key={s}
                disabled={busy}
                variant={s === "CANCELLED" ? "outline" : "primary"}
                onClick={() => changeStatus(s)}
              >
                {s === "CANCELLED" ? "Hủy đơn" : `Chuyển: ${STATUS[s]}`}
              </Button>
            ))}
            {order.status === "CANCELLED" && order.paymentStatus === "PAID" && (
              <Button
                disabled={busy}
                onClick={() => act("refund", {}, "Đã đánh dấu hoàn tiền")}
              >
                Đánh dấu đã hoàn tiền
              </Button>
            )}
          </div>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="text-sm">
            <h2 className="mb-2 font-bold">Khách hàng</h2>
            <p>
              {order.user.fullName}, {order.user.email}
            </p>
            <p>
              Nhận: {a.recipient}, {a.phone}
            </p>
            <p>
              {[a.street, a.ward, a.district, a.province]
                .filter(Boolean)
                .join(", ")}
            </p>
            {order.note && (
              <p className="mt-2 text-accent">Khách ghi: {order.note}</p>
            )}
          </Card>
          <Card>
            <form
              key={order.adminNote}
              onSubmit={saveNote}
              className="flex flex-col items-start gap-2"
            >
              <h2 className="text-sm font-bold">Ghi chú nội bộ</h2>
              <textarea
                name="adminNote"
                maxLength={500}
                defaultValue={order.adminNote ?? ""}
                className={`${input} h-24 w-full`}
              />
              <Button disabled={busy}>Lưu ghi chú</Button>
            </form>
          </Card>
        </div>

        <Card className="text-sm">
          {order.items.map((i) => (
            <p key={i.id} className="flex justify-between gap-3 py-1">
              <span>
                {i.productName} ({i.color}, {i.size}) x{i.quantity}
              </span>
              <span>{vnd(i.price * i.quantity)}</span>
            </p>
          ))}
          <p className="mt-3 border-t border-brand-100 pt-3 text-right">
            Giảm {vnd(order.discount)}, ship {vnd(order.shippingFee)},{" "}
            <b>tổng {vnd(order.total)}</b>
          </p>
        </Card>

        <Card className="text-sm">
          <h2 className="mb-2 font-bold">Lịch sử</h2>
          {order.history.map((h) => (
            <p key={h.id}>
              {dateTime(h.createdAt)}: {STATUS[h.status]}{" "}
              {h.note && `(${h.note})`}
            </p>
          ))}
        </Card>
      </div>
      <Invoice order={order} />
    </>
  );
}
