import { useState } from "react";
import toast from "react-hot-toast";
import ProductSearch from "../components/ProductSearch";
import { Button, Card, Field, Table, Title } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { api, run } from "../lib/api";
import { toISO, toLocalInput } from "../lib/date";
import { dateTime, vnd } from "../lib/format";
import { confirm } from "../stores/confirm";
import Thumb from "../components/Thumb";
import MoneyInput from "../components/MoneyInput";

const emptyItem = () => ({
  key: crypto.randomUUID(),
  productId: null,
  salePrice: "",
  quantity: 10,
});

function SaleForm({ sale, onDone, onCancel }) {
  const [items, setItems] = useState(
    () => sale?.items.map((i) => ({ ...i, key: i.id })) ?? [emptyItem()],
  );
  const edit = (key, changes) =>
    setItems((list) =>
      list.map((i) => (i.key === key ? { ...i, ...changes } : i)),
    );

  async function submit(e) {
    e.preventDefault();
    if (items.some((i) => !i.productId))
      return toast.error("Hãy chọn sản phẩm cho tất cả các dòng");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const body = {
      name: f.name,
      startsAt: toISO(f.startsAt),
      endsAt: toISO(f.endsAt),
      items: items.map((i) => ({
        productId: i.productId,
        salePrice: Number(i.salePrice),
        quantity: Number(i.quantity),
      })),
    };
    const ok = await run(
      () =>
        sale
          ? api.put(`/admin/flash-sales/${sale.id}`, body)
          : api.post("/admin/flash-sales", body),
      "Đã lưu flash sale",
    );
    if (ok) onDone();
  }

  return (
    <Card className="mb-4">
      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field
            label="Tên"
            name="name"
            required
            minLength={2}
            defaultValue={sale?.name}
          />
          <Field
            label="Bắt đầu"
            name="startsAt"
            type="datetime-local"
            required
            defaultValue={toLocalInput(sale?.startsAt)}
          />
          <Field
            label="Kết thúc"
            name="endsAt"
            type="datetime-local"
            required
            defaultValue={toLocalInput(
              sale?.endsAt ?? new Date(Date.now() + 86400_000),
            )}
          />
        </div>
        {items.map((item) => (
          <div
            key={item.key}
            className="grid items-end gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]"
          >
            <ProductSearch
              product={item.product}
              excluded={items.map((i) => i.productId)}
              onPick={(p) => edit(item.key, { productId: p.id, product: p })}
            />
            <MoneyInput
              label="Giá sale"
              required
              value={item.salePrice}
              onChange={(salePrice) => edit(item.key, { salePrice })}
            />
            <Field
              label="Số suất"
              type="number"
              min="1"
              required
              value={item.quantity}
              onChange={(e) => edit(item.key, { quantity: e.target.value })}
            />
            <button
              type="button"
              disabled={items.length === 1}
              onClick={() => setItems(items.filter((i) => i.key !== item.key))}
              className="pb-2 text-sm font-semibold text-accent disabled:opacity-40"
            >
              Xóa
            </button>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setItems([...items, emptyItem()])}
          >
            Thêm sản phẩm
          </Button>
          <Button>Lưu</Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Hủy
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function FlashSales() {
  const { data, reload } = useFetch("/admin/flash-sales");
  const [editing, setEditing] = useState(null);

  async function remove(s) {
    const ok = await confirm({
      title: "Xóa flash sale?",
      message: `Bạn có muốn xóa "${s.name}" không?`,
      confirmText: "Xóa",
    });
    if (!ok) return;
    setEditing(null);
    await run(() => api.delete(`/admin/flash-sales/${s.id}`), "Đã xóa");
    reload();
  }

  return (
    <>
      <Title>Flash sale</Title>
      <Button className="mb-4" onClick={() => setEditing({})}>
        Tạo flash sale
      </Button>
      {editing && (
        <SaleForm
          key={editing.id ?? "new"}
          sale={editing.id ? editing : undefined}
          onDone={() => {
            setEditing(null);
            reload();
          }}
          onCancel={() => setEditing(null)}
        />
      )}
      <Table
        rows={data ?? []}
        columns={[
          { label: "Tên", render: (s) => s.name },
          {
            label: "Thời gian",
            render: (s) => `${dateTime(s.startsAt)} đến ${dateTime(s.endsAt)}`,
          },
          {
            label: "Sản phẩm",
            render: (s) =>
              s.items.map((i) => (
                <div key={i.id} className="flex items-center gap-3 py-1">
                  <Thumb images={i.product.images} />
                  <p>
                    {i.product.name}: {vnd(i.salePrice)} ({i.sold}/{i.quantity})
                  </p>
                </div>
              )),
          },
          {
            label: "",
            render: (s) => (
              <div className="flex gap-3 font-semibold">
                <button
                  onClick={() => setEditing(s)}
                  className="text-brand-700"
                >
                  Sửa
                </button>
                <button onClick={() => remove(s)} className="text-accent">
                  Xóa
                </button>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
