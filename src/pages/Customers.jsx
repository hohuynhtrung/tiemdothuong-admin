import { Link } from "react-router";
import { Button, Pagination, Table, Title, input } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { useListParams } from "../hooks/useListParams";
import SearchInput from "../components/SearchInput";

export default function Customers() {
  const { params, update, query } = useListParams();
  const { data, error } = useFetch(`/admin/customers?${query}`);

  return (
    <>
      <Title>Khách hàng</Title>
      <div className="mb-4">
        <SearchInput
          value={params.get("q") ?? ""}
          onSearch={(q) => update({ q }, { replace: true })}
          placeholder="Tên, email, SĐT"
        />
      </div>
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
