import Drawer from "./Drawer";
import { Table } from "./ui";
import { useFetch } from "../hooks/useFetch";
import { dateTime, vnd } from "../lib/format";

export default function ProductDetail({ id, onClose }) {
  const { data, error } = useFetch(`/admin/products/${id}/insight`);
  const p = data?.product;

  return (
    <Drawer title={p?.name ?? "Chi tiết sản phẩm"} onClose={onClose}>
      {error && <p className="text-accent">{error}</p>}
      {!data && !error && <p>Đang tải...</p>}
      {p && (
        <>
          <div className="flex gap-3 overflow-x-auto">
            {p.images.map((img) => (
              <img
                key={img.id}
                src={img.url}
                alt=""
                className="h-32 w-28 shrink-0 rounded-xl object-cover"
              />
            ))}
          </div>
          <p>
            {p.category.name} | {p.brand.name} | Đã bán {p.soldCount} |{" "}
            {p.isActive ? "Đang bán" : "Ngừng bán"}
          </p>
          <p className="whitespace-pre-line">{p.description}</p>
          {p.specs &&
            Object.entries(p.specs).map(([k, v]) => (
              <p key={k}>
                <b>{k}:</b> {v}
              </p>
            ))}

          <h3 className="font-bold">Phân loại</h3>
          <Table
            rows={p.variants}
            columns={[
              { label: "SKU", render: (v) => v.sku },
              { label: "Màu, size", render: (v) => `${v.color}, ${v.size}` },
              { label: "Giá", render: (v) => vnd(v.price) },
              { label: "Tồn", render: (v) => v.stock },
            ]}
          />

          <h3 className="font-bold">Khuyến mãi</h3>
          {p.flashSales.length ? (
            p.flashSales.map((s) => (
              <p key={s.id} className="rounded-xl bg-brand-50 p-3 text-accent">
                {s.flashSale.name}: {vnd(s.salePrice)}, đã bán {s.sold}/
                {s.quantity}, đến {dateTime(s.flashSale.endsAt)}
              </p>
            ))
          ) : (
            <p>Không nằm trong flash sale nào.</p>
          )}
          <p className="text-ink/60">
            Mã giảm giá áp dụng theo tổng đơn, không gắn riêng sản phẩm. Các mã
            đang hiệu lực:
          </p>
          {!data.coupons.length && <p>Không có mã nào.</p>}
          {data.coupons.map((c) => (
            <p key={c.id}>
              <b>{c.code}</b> (
              {c.type === "PERCENT" ? `${c.value}%` : vnd(c.value)}
              {c.isPrivate && ", tài khoản được chọn"}):{" "}
              {p.minPrice >= c.minOrder
                ? "mua 1 sản phẩm là đủ điều kiện"
                : `cần đơn từ ${vnd(c.minOrder)}`}
            </p>
          ))}

          <h3 className="font-bold">Khách đã mua ({data.buyers.length})</h3>
          <Table
            rows={data.buyers}
            columns={[
              { label: "Tên", render: (b) => b.fullName },
              { label: "Email", render: (b) => b.email },
              { label: "SĐT", render: (b) => b.phone ?? "" },
              { label: "Số lượng", render: (b) => b.quantity },
            ]}
          />
        </>
      )}
    </Drawer>
  );
}
