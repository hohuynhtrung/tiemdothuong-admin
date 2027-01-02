import { useState } from "react";
import { Link } from "react-router";
import ConfirmDialog from "../components/ConfirmDialog";
import SearchInput from "../components/SearchInput";
import ProductDetail from "../components/ProductDetail";
import { Pagination, Select, Table, Title } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { useListParams } from "../hooks/useListParams";
import { api, run } from "../lib/api";
import { vnd } from "../lib/format";
import Thumb from "../components/Thumb";

export default function Products() {
  const { params, update, query } = useListParams();
  const { data, error, reload } = useFetch(`/admin/products?${query}`);
  const { data: categories } = useFetch("/categories");
  const { data: brands } = useFetch("/brands");
  const [stopping, setStopping] = useState(null);
  const [viewing, setViewing] = useState(null);

  async function mutate(action, message) {
    await run(action, message);
    reload();
  }

  function stop() {
    const { id } = stopping;
    setStopping(null);
    mutate(() => api.delete(`/admin/products/${id}`), "Đã ngừng bán");
  }

  return (
    <>
      <div className="flex justify-between gap-3">
        <Title>Sản phẩm</Title>
        <Link
          to="/products/new"
          className="h-fit rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          Thêm sản phẩm
        </Link>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput
          value={params.get("q") ?? ""}
          onSearch={(q) => update({ q }, { replace: true })}
          placeholder="Tên sản phẩm"
        />
        <Select
          aria-label="Danh mục"
          value={params.get("category") ?? ""}
          onChange={(e) => update({ category: e.target.value })}
        >
          <option value="">Mọi danh mục</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Brand"
          value={params.get("brand") ?? ""}
          onChange={(e) => update({ brand: e.target.value })}
        >
          <option value="">Mọi brand</option>
          {brands?.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </Select>
      </div>
      {error && <p className="text-accent">{error}</p>}
      {data && (
        <>
          <Table
            rows={data.items}
            columns={[
              { label: "Ảnh", render: (p) => <Thumb images={p.images} /> },
              { label: "Tên", render: (p) => p.name },
              { label: "Danh mục", render: (p) => p.category.name },
              {
                label: "Giá từ",
                render: (p) => (
                  <div className="whitespace-nowrap">
                    {p.salePrice != null && p.salePrice < p.minPrice ? (
                      <>
                        <p className="font-bold text-accent">
                          {vnd(p.salePrice)} (Đang sale)
                        </p>
                        <s className="text-ink/50">{vnd(p.minPrice)}</s>
                      </>
                    ) : (
                      vnd(p.minPrice)
                    )}
                  </div>
                ),
              },
              {
                label: "Tồn kho",
                render: (p) =>
                  p.variants
                    .filter((v) => v.isActive)
                    .reduce((s, v) => s + v.stock, 0),
              },
              {
                label: "Trạng thái",
                render: (p) => (
                  <span className={p.isActive ? "" : "text-accent"}>
                    {p.isActive ? "Đang bán" : "Ngừng bán"}
                  </span>
                ),
              },
              {
                label: "Thao tác",
                render: (p) => (
                  <div className="flex gap-2 whitespace-nowrap font-semibold">
                    <Link
                      to={`/products/${p.id}`}
                      className="rounded-full border border-brand-500 px-3 py-1 text-brand-700"
                    >
                      Sửa
                    </Link>
                    {p.isActive ? (
                      <button
                        onClick={() => setStopping(p)}
                        className="rounded-full border border-accent px-3 py-1 text-accent cursor-pointer"
                      >
                        Ngừng bán
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          mutate(
                            () => api.patch(`/admin/products/${p.id}/restore`),
                            "Đã bán trở lại",
                          )
                        }
                        className="rounded-full bg-accent px-3 py-1 text-white cursor-pointer"
                      >
                        Bán trở lại
                      </button>
                    )}
                    <button
                      onClick={() => setViewing(p.id)}
                      className="rounded-full bg-brand-100 px-3 py-1 text-brand-700 cursor-pointer"
                    >
                      Xem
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
      {stopping && (
        <ConfirmDialog
          title="Ngừng bán?"
          message={`Bạn có muốn ngừng bán "${stopping.name}" không?`}
          confirmText="Ngừng bán"
          onConfirm={stop}
          onCancel={() => setStopping(null)}
        />
      )}
      {viewing && (
        <ProductDetail id={viewing} onClose={() => setViewing(null)} />
      )}
    </>
  );
}
