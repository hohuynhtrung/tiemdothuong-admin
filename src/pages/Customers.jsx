import { Link } from "react-router";
import { Button, Pagination, Table, Title, input } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { useListParams } from "../hooks/useListParams";

export default function Customers() {
  const { params, update, query } = useListParams();
  const { data, error } = useFetch(`/admin/customers?${query}`);

  function search(e) {
    e.preventDefault();
    update({ q: new FormData(e.currentTarget).get("q").trim() });
  }

  return (
    <>
      <Title>Khách hàng</Title>
      <form key={params.get("q")} onSubmit={search} className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={params.get("q") ?? ""}
          placeholder="Tên, email, SĐT"
          className={input}
        />
        <Button>Tìm</Button>
      </form>
      {error && <p className="text-accent">{error}</p>}
      {data && (
        <>
          <Table
            rows={data.items}
            columns={[
              {
                label: "Họ tên",
                render: (c) => (
                  <Link
                    to={`/customers/${c.id}`}
                    className="font-semibold text-brand-700"
                  >
                    {c.fullName}
                  </Link>
                ),
              },
              { label: "Email", render: (c) => c.email },
              { label: "SĐT", render: (c) => c.phone ?? "" },
              { label: "Số đơn", render: (c) => c._count.orders },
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
