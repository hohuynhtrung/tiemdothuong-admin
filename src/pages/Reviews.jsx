import SearchInput from "../components/SearchInput";
import { Button, Pagination, Select, Table, Title } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { useListParams } from "../hooks/useListParams";
import { api, run } from "../lib/api";
import { dateTime } from "../lib/format";

export default function Reviews() {
  const { params, update, query } = useListParams();
  const { data, error, reload } = useFetch(`/admin/reviews?${query}`);

  async function toggle(r) {
    await run(
      () => api.patch(`/admin/reviews/${r.id}`, { isHidden: !r.isHidden }),
      r.isHidden ? "Đã hiện đánh giá" : "Đã ẩn đánh giá",
    );
    reload();
  }

  return (
    <>
      <Title>Đánh giá</Title>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput
          value={params.get("q") ?? ""}
          onSearch={(q) => update({ q }, { replace: true })}
          placeholder="Sản phẩm, khách, nội dung"
        />
        <Select
          aria-label="Số sao"
          value={params.get("rating") ?? ""}
          onChange={(e) => update({ rating: e.target.value })}
        >
          <option value="">Mọi số sao</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} sao
            </option>
          ))}
        </Select>
        <Select
          aria-label="Hiển thị"
          value={params.get("hidden") ?? ""}
          onChange={(e) => update({ hidden: e.target.value })}
        >
          <option value="">Tất cả</option>
          <option value="false">Đang hiện</option>
          <option value="true">Đã ẩn</option>
        </Select>
      </div>
      {error && <p className="text-accent">{error}</p>}
      {data && (
        <>
          <Table
            rows={data.items}
            columns={[
              { label: "Sản phẩm", render: (r) => r.product.name },
              { label: "Khách", render: (r) => r.user.fullName },
              { label: "Gmail", render: (r) => r.user.email },
              { label: "Sao", render: (r) => `${r.rating}/5` },
              {
                label: "Nội dung",
                render: (r) => (
                  <span className={r.isHidden ? "line-through opacity-50" : ""}>
                    {r.comment}
                  </span>
                ),
              },
              { label: "Ngày", render: (r) => dateTime(r.createdAt) },
              {
                label: "",
                render: (r) => (
                  <Button
                    variant={r.isHidden ? "primary" : "outline"}
                    onClick={() => toggle(r)}
                  >
                    {r.isHidden ? "Hiện" : "Ẩn"}
                  </Button>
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
