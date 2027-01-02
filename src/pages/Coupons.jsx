import { useState } from "react";
import toast from "react-hot-toast";
import CouponDetail from "../components/CouponDetail";
import CustomerPicker from "../components/CustomerPicker";
import MoneyInput from "../components/MoneyInput";
import SearchInput from "../components/SearchInput";
import {
  Button,
  Card,
  Field,
  Pagination,
  Select,
  Table,
  Title,
} from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { useListParams } from "../hooks/useListParams";
import { api, run } from "../lib/api";
import { toISO, toLocalInput } from "../lib/date";
import { dateTime, vnd } from "../lib/format";
import { confirm } from "../stores/confirm";

function CouponForm({ coupon, onDone, onCancel }) {
  const c = coupon ?? {};
  const [type, setType] = useState(c.type ?? "PERCENT");
  const [isPrivate, setPrivate] = useState(c.isPrivate ?? false);
  const [users, setUsers] = useState(c.allowedUsers ?? []);
  const [newUser, setNewUser] = useState(c.newUserOnly ?? false);
  const nextMonth = new Date(Date.now() + 30 * 86400_000);

  async function submit(e) {
    e.preventDefault();
    if (isPrivate && !newUser && !users.length)
      return toast.error("Chọn ít nhất một khách hàng");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const body = {
      code: f.code,
      type,
      value: Number(f.value),
      maxDiscount: Number(f.maxDiscount) || null,
      minOrder: Number(f.minOrder),
      usageLimit: Number(f.usageLimit),
      perUserLimit: Number(f.perUserLimit),
      startsAt: toISO(f.startsAt),
      expiresAt: toISO(f.expiresAt),
      isActive: f.isActive === "on",
      isPrivate: isPrivate && !newUser,
      newUserOnly: newUser,
      userIds: users.map((u) => u.id),
    };
    const ok = await run(
      () =>
        coupon
          ? api.put(`/admin/coupons/${coupon.id}`, body)
          : api.post("/admin/coupons", body),
      "Đã lưu mã",
    );
    if (ok) onDone();
  }

  return (
    <Card className="mb-4">
      <form onSubmit={submit} className="space-y-3">
        <div className="grid items-end gap-3 sm:grid-cols-3">
          <Field
            label="Mã"
            name="code"
            required
            pattern="[A-Za-z0-9]{3,30}"
            defaultValue={c.code}
          />
          <Select
            label="Loại"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="PERCENT">Phần trăm</option>
            <option value="FIXED">Số tiền</option>
          </Select>
          {type === "FIXED" ? (
            <MoneyInput
              key="fixed"
              label="Số tiền giảm"
              name="value"
              required
              defaultValue={c.type === "FIXED" ? c.value : ""}
            />
          ) : (
            <Field
              key="percent"
              label="Giảm (%)"
              name="value"
              type="number"
              min="1"
              max="100"
              required
              defaultValue={c.type === "PERCENT" ? c.value : ""}
            />
          )}
          <MoneyInput
            label="Giảm tối đa"
            name="maxDiscount"
            defaultValue={c.maxDiscount ?? ""}
          />
          <MoneyInput
            label="Đơn tối thiểu"
            name="minOrder"
            required
            defaultValue={c.minOrder ?? 0}
          />
          <Field
            label="Tổng lượt"
            name="usageLimit"
            type="number"
            min="1"
            required
            defaultValue={c.usageLimit ?? 100}
          />
          <Field
            key={newUser ? "locked" : "free"}
            label="Lượt mỗi người"
            name="perUserLimit"
            type="number"
            min="1"
            required
            readOnly={newUser}
            defaultValue={newUser ? 1 : (c.perUserLimit ?? 1)}
          />
          <Field
            label="Bắt đầu"
            name="startsAt"
            type="datetime-local"
            required
            defaultValue={toLocalInput(c.startsAt)}
          />
          <Field
            label="Hết hạn"
            name="expiresAt"
            type="datetime-local"
            required
            defaultValue={toLocalInput(c.expiresAt ?? nextMonth)}
          />
        </div>
        <div className="flex flex-wrap gap-5 text-sm">
          <label>
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={c.isActive ?? true}
            />{" "}
            Đang bật
          </label>
          <label>
            <input
              type="checkbox"
              checked={newUser}
              onChange={(e) => setNewUser(e.target.checked)}
            />{" "}
            Mã chào mừng tài khoản mới (24 giờ)
          </label>
          {!newUser && (
            <label>
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setPrivate(e.target.checked)}
              />{" "}
              Chỉ cho tài khoản được chọn
            </label>
          )}
        </div>
        {isPrivate && !newUser && (
          <CustomerPicker selected={users} onChange={setUsers} />
        )}
        <div className="flex gap-2">
          <Button>{coupon ? "Cập nhật" : "Thêm mã"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Hủy
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function Coupons() {
  const { params, update, query } = useListParams();
  const { data, reload } = useFetch(`/admin/coupons?${query}`);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);

  async function remove(c) {
    const ok = await confirm({
      title: "Xóa mã?",
      message: `Xóa mã ${c.code}? Mã đã dùng sẽ chỉ bị tắt.`,
      confirmText: "Xóa",
    });
    if (!ok) return;
    setViewing(null);
    await run(() => api.delete(`/admin/coupons/${c.id}`), "Đã xử lý");
    reload();
  }

  return (
    <>
      <Title>Mã giảm giá</Title>
      <div className="mb-4 flex flex-wrap justify-between gap-3">
        <SearchInput
          value={params.get("q") ?? ""}
          onSearch={(q) => update({ q }, { replace: true })}
          placeholder="Tìm mã"
        />
        <Button
          onClick={() => {
            setViewing(null);
            setEditing({});
          }}
        >
          Tạo mã
        </Button>
      </div>
      {editing && (
        <CouponForm
          key={editing.id ?? "new"}
          coupon={editing.id ? editing : undefined}
          onDone={() => {
            setEditing(null);
            reload();
          }}
          onCancel={() => setEditing(null)}
        />
      )}
      {viewing && (
        <CouponDetail
          key={viewing}
          id={viewing}
          onClose={() => setViewing(null)}
        />
      )}
      {data && (
        <>
          <Table
            rows={data.items}
            columns={[
              { label: "Mã", render: (c) => <b>{c.code}</b> },
              {
                label: "Giảm",
                render: (c) =>
                  c.type === "PERCENT" ? `${c.value}%` : vnd(c.value),
              },
              { label: "Đơn tối thiểu", render: (c) => vnd(c.minOrder) },
              {
                label: "Áp dụng cho",
                render: (c) =>
                  c.newUserOnly
                    ? "Tài khoản mới (24 giờ)"
                    : c.isPrivate
                      ? `${c.allowedUsers.length} tài khoản`
                      : "Mọi khách",
              },
              {
                label: "Đã dùng",
                render: (c) => `${c.usedCount}/${c.usageLimit}`,
              },
              { label: "Hết hạn", render: (c) => dateTime(c.expiresAt) },
              { label: "Bật", render: (c) => (c.isActive ? "Có" : "Không") },
              {
                label: "",
                render: (c) => (
                  <div className="flex gap-3 whitespace-nowrap font-semibold">
                    <button
                      onClick={() => {
                        setEditing(null);
                        setViewing(c.id);
                      }}
                      className="text-brand-700"
                    >
                      Chi tiết
                    </button>
                    <button
                      onClick={() => {
                        setViewing(null);
                        setEditing(c);
                      }}
                      className="text-brand-700"
                    >
                      Sửa
                    </button>
                    <button onClick={() => remove(c)} className="text-accent">
                      Xóa
                    </button>
                  </div>
                ),
              },
            ]}
          />
          <Pagination
            pagination={data.pagination}
            onChange={(page) => update({ page: String(page) })}
          />
        </>
      )}
    </>
  );
}
