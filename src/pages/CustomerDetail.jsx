import { useState } from "react";
import { Link, useParams } from "react-router";
import { Button, Card, Field, Title } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { api, run } from "../lib/api";
import { STATUS, vnd } from "../lib/format";
import { confirm } from "../stores/confirm";

const fields = [
  ["recipient", "Người nhận"],
  ["phone", "Số điện thoại"],
  ["province", "Tỉnh/Thành"],
  ["district", "Quận/Huyện"],
  ["ward", "Phường/Xã"],
  ["street", "Số nhà, đường"],
];
const formData = (e) => Object.fromEntries(new FormData(e.currentTarget));

export default function CustomerDetail() {
  const { id } = useParams();
  const { data: c, error, reload } = useFetch(`/admin/customers/${id}`);
  const [editing, setEditing] = useState(null);
  const base = `/admin/customers/${id}`;

  if (error) return <p className="text-accent">{error}</p>;
  if (!c || String(c.id) !== id) return <p>Đang tải...</p>;

  async function mutate(action, message) {
    const ok = await run(action, message);
    reload();
    return ok;
  }

  function saveProfile(e) {
    e.preventDefault();
    const body = formData(e);
    mutate(
      () => api.patch(base, { ...body, phone: body.phone || null }),
      "Đã cập nhật",
    );
  }

  async function saveAddress(e) {
    e.preventDefault();
    const body = {
      ...formData(e),
      isDefault: e.currentTarget.isDefault.checked,
    };
    const ok = await mutate(
      () =>
        editing.id
          ? api.put(`${base}/addresses/${editing.id}`, body)
          : api.post(`${base}/addresses`, body),
      "Đã lưu địa chỉ",
    );
    if (ok) setEditing(null);
  }

  async function removeAddress(a) {
    const ok = await confirm({
      title: "Xóa địa chỉ?",
      message: `Bạn có muốn xóa địa chỉ của ${a.recipient} không?`,
      confirmText: "Xóa",
    });
    if (!ok) return;
    setEditing(null);
    mutate(() => api.delete(`${base}/addresses/${a.id}`), "Đã xóa địa chỉ");
  }

  return (
    <div className="space-y-4">
      <Title>{c.fullName}</Title>
      <Card>
        <p className="mb-3 text-sm">
          {c.email}. Đã chi: <b>{vnd(c.totalSpent)}</b>
        </p>
        <form
          key={`${c.fullName}-${c.phone}`}
          onSubmit={saveProfile}
          className="flex flex-wrap items-end gap-3"
        >
          <Field
            label="Họ tên"
            name="fullName"
            required
            minLength={2}
            defaultValue={c.fullName}
          />
          <Field
            label="SĐT"
            name="phone"
            pattern="0[0-9]{9}"
            defaultValue={c.phone ?? ""}
          />
          <Button>Lưu</Button>
        </form>
      </Card>

      <Card className="space-y-3 text-sm">
        <h2 className="font-bold">Địa chỉ</h2>
        {c.addresses.map((a) => (
          <div key={a.id} className="border-b border-brand-100 pb-2">
            <p>
              {a.recipient}, {a.phone}{" "}
              {a.isDefault && <span className="text-accent">(Mặc định)</span>}
            </p>
            <p>
              {[a.street, a.ward, a.district, a.province]
                .filter(Boolean)
                .join(", ")}
            </p>
            <button
              onClick={() => setEditing(a)}
              className="mr-4 font-semibold text-brand-700"
            >
              Sửa
            </button>
            <button
              onClick={() => removeAddress(a)}
              className="font-semibold text-accent"
            >
              Xóa
            </button>
          </div>
        ))}
        {editing ? (
          <form
            key={editing.id ?? "new"}
            onSubmit={saveAddress}
            className="grid gap-3 sm:grid-cols-2"
          >
            {fields.map(([name, label]) => (
              <Field
                key={name}
                label={label}
                name={name}
                required={name !== "district"}
                pattern={name === "phone" ? "0[0-9]{9}" : undefined}
                defaultValue={editing[name] ?? ""}
              />
            ))}
            <label>
              <input
                type="checkbox"
                name="isDefault"
                defaultChecked={editing.isDefault}
              />{" "}
              Mặc định
            </label>
            <div className="flex gap-2">
              <Button>Lưu địa chỉ</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Hủy
              </Button>
            </div>
          </form>
        ) : (
          <Button variant="outline" onClick={() => setEditing({})}>
            Thêm địa chỉ
          </Button>
        )}
      </Card>

      <Card className="text-sm">
        <h2 className="mb-2 font-bold">10 đơn gần nhất</h2>
        {c.orders.map((o) => (
          <p key={o.id}>
            <Link
              to={`/orders/${o.code}`}
              className="font-semibold text-brand-700"
            >
              {o.code}
            </Link>{" "}
            {STATUS[o.status]}, {vnd(o.total)}
          </p>
        ))}
      </Card>
    </div>
  );
}
