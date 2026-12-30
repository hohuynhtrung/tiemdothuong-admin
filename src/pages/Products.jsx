import { Link } from "react-router";
import {
  Button,
  Pagination,
  Select,
  Table,
  Title,
  input,
} from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { useListParams } from "../hooks/useListParams";
import { api, run } from "../lib/api";
import { vnd } from "../lib/format";

export default function Products() {
  const { params, update, query } = useListParams();
  const { data, error, reload } = useFetch(`/admin/products?${query}`);
  const { data: categories } = useFetch("/categories");
  const { data: brands } = useFetch("/brands");

  async function hide(p) {
    if (!window.confirm(`Ngừng bán "${p.name}"?`)) return;
    await run(() => api.delete(`/admin/products/${p.id}`), "Đã ngừng bán");
    reload();
  }

  function search(e) {
    e.preventDefault();
    update({ q: new FormData(e.currentTarget).get("q").trim() });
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
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <form key={params.get("q")} onSubmit={search} className="flex gap-2">
          <input
            name="q"
            defaultValue={params.get("q") ?? ""}
            placeholder="Tên sản phẩm"
            className={input}
          />
          <Button>Tìm</Button>
        </form>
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
              {
                label: "Tên",
                render: (p) => (
                  <Link
                    to={`/products/${p.id}`}
                    className="font-semibold text-brand-700"
                  >
                    {p.name}
                  </Link>
                ),
              },
              { label: "Danh mục", render: (p) => p.category.name },
              { label: "Giá từ", render: (p) => vnd(p.minPrice) },
              {
                label: "Tồn kho",
                render: (p) =>
                  p.variants
                    .filter((v) => v.isActive)
                    .reduce((s, v) => s + v.stock, 0),
              },
              {
                label: "Trạng thái",
                render: (p) => (p.isActive ? "Đang bán" : "Ngừng bán"),
              },
              {
                label: "",
                render: (p) =>
                  p.isActive && (
                    <button
                      onClick={() => hide(p)}
                      className="font-semibold text-accent"
                    >
                      Ngừng bán
                    </button>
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
