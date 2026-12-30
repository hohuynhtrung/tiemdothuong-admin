import { useState } from "react";
import {
  Button,
  Card,
  Field,
  Pagination,
  Select,
  Table,
  Title,
  input,
} from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { useListParams } from "../hooks/useListParams";
import { api, run } from "../lib/api";
import { toISO, toLocalInput } from "../lib/date";
import { dateTime, vnd } from "../lib/format";

function CouponForm({ coupon, onDone, onCancel }) {
  const c = coupon ?? {};
  const nextMonth = new Date(Date.now() + 30 * 86400_000);

  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const body = {
      code: f.code,
      type: f.type,
      value: Number(f.value),
      maxDiscount: Number(f.maxDiscount) || null,
      minOrder: Number(f.minOrder),
      usageLimit: Number(f.usageLimit),
      perUserLimit: Number(f.perUserLimit),
      startsAt: toISO(f.startsAt),
      expiresAt: toISO(f.expiresAt),
      isActive: f.isActive === "on",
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
      <form onSubmit={submit} className="grid items-end gap-3 sm:grid-cols-3">
        <Field
          label="Mã"
          name="code"
          required
          pattern="[A-Za-z0-9]{3,30}"
          defaultValue={c.code}
        />
        <Select label="Loại" name="type" defaultValue={c.type ?? "PERCENT"}>
          <option value="PERCENT">Phần trăm</option>
          <option value="FIXED">Số tiền</option>
        </Select>
        <Field
          label="Giá trị (% hoặc đ)"
          name="value"
          type="number"
          min="1"
          required
          defaultValue={c.value}
        />
        <Field
          label="Giảm tối đa"
          name="maxDiscount"
          type="number"
          min="0"
          defaultValue={c.maxDiscount ?? ""}
        />
        <Field
          label="Đơn tối thiểu"
          name="minOrder"
          type="number"
          min="0"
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
          label="Lượt mỗi người"
          name="perUserLimit"
          type="number"
          min="1"
          required
          defaultValue={c.perUserLimit ?? 1}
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
        <label className="text-sm">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={c.isActive ?? true}
          />{" "}
          Đang bật
        </label>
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

  async function remove(c) {
    if (!window.confirm(`Xóa mã ${c.code}? Mã đã dùng sẽ chỉ bị tắt.`)) return;
    await run(() => api.delete(`/admin/coupons/${c.id}`), "Đã xử lý");
    reload();
  }

  function search(e) {
    e.preventDefault();
    update({ q: new FormData(e.currentTarget).get("q").trim() });
  }

  return (
    <>
      <Title>Mã giảm giá</Title>
      <div className="mb-4 flex flex-wrap justify-between gap-3">
        <form key={params.get("q")} onSubmit={search} className="flex gap-2">
          <input
            name="q"
            defaultValue={params.get("q") ?? ""}
            placeholder="Tìm mã"
            className={input}
          />
          <Button>Tìm</Button>
        </form>
        <Button onClick={() => setEditing({})}>Tạo mã</Button>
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
              {
                label: "Đã dùng",
                render: (c) => `${c.usedCount}/${c.usageLimit}`,
              },
              { label: "Hết hạn", render: (c) => dateTime(c.expiresAt) },
              { label: "Bật", render: (c) => (c.isActive ? "Có" : "Không") },
              {
                label: "",
                render: (c) => (
                  <div className="flex gap-3 font-semibold">
                    <button
                      onClick={() => setEditing(c)}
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
