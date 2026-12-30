import { Link } from "react-router";
import { Button, Pagination, Table, Title, input } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { useListParams } from "../hooks/useListParams";
import { PAYMENT, STATUS, dateTime, vnd } from "../lib/format";

export default function Orders() {
  const { params, update, query } = useListParams();
  const { data, error } = useFetch(`/admin/orders?${query}`);

  function search(e) {
    e.preventDefault();
    update({ q: new FormData(e.currentTarget).get("q").trim() });
  }

  return (
    <>
      <Title>Đơn hàng</Title>
      <div className="mb-4 flex flex-wrap gap-3">
        <form key={params.get("q")} onSubmit={search} className="flex gap-2">
          <input
            name="q"
            defaultValue={params.get("q") ?? ""}
            placeholder="Mã đơn, tên, email"
            className={input}
          />
          <Button>Tìm</Button>
        </form>
        <select
          aria-label="Trạng thái"
          value={params.get("status") ?? ""}
          onChange={(e) => update({ status: e.target.value })}
          className={input}
        >
          <option value="">Mọi trạng thái</option>
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select
          aria-label="Thanh toán"
          value={params.get("paymentMethod") ?? ""}
          onChange={(e) => update({ paymentMethod: e.target.value })}
          className={input}
        >
          <option value="">Mọi hình thức</option>
          <option value="COD">COD</option>
          <option value="SEPAY">SePay</option>
        </select>
      </div>

      {error && <p className="text-accent">{error}</p>}
      {data && (
        <>
          <Table
            rows={data.items}
            columns={[
              {
                label: "Mã đơn",
                render: (o) => (
                  <Link
                    to={`/orders/${o.code}`}
                    className="font-semibold text-brand-700"
                  >
                    {o.code}
                  </Link>
                ),
              },
              { label: "Khách", render: (o) => o.user.fullName },
              { label: "Ngày đặt", render: (o) => dateTime(o.createdAt) },
              { label: "Tổng", render: (o) => vnd(o.total) },
              {
                label: "Thanh toán",
                render: (o) =>
                  `${o.paymentMethod}, ${PAYMENT[o.paymentStatus]}`,
              },
              { label: "Trạng thái", render: (o) => STATUS[o.status] },
            ]}
          />
          <Pagination
            pagination={data.pagination}
            onChange={(page) =>
              update({ q: params.get("q"), page: String(page) })
            }
          />
        </>
      )}
    </>
  );
}
