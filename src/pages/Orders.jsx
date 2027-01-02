import { Link } from "react-router";
import ExportOrders from "../components/ExportOrders";
import SearchInput from "../components/SearchInput";
import { Pagination, Table, Title, input } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { useListParams } from "../hooks/useListParams";
import { PAYMENT, STATUS, vnd } from "../lib/format";

const columns = [
  {
    label: "Mã đơn",
    render: (o) => (
      <Link to={`/orders/${o.code}`} className="font-semibold text-brand-700">
        {o.code}
      </Link>
    ),
  },
  {
    label: "Giờ",
    render: (o) =>
      new Date(o.createdAt).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
  },
  { label: "Khách", render: (o) => o.user.fullName },
  { label: "Email", render: (o) => o.user.email },
  {
    label: "Điện thoại",
    render: (o) => o.user.phone ?? o.shippingAddress.phone,
  },
  {
    label: "Tổng",
    render: (o) => <span className="whitespace-nowrap">{vnd(o.total)}</span>,
  },
  {
    label: "Thanh toán",
    render: (o) => `${o.paymentMethod}, ${PAYMENT[o.paymentStatus]}`,
  },
  { label: "Trạng thái", render: (o) => STATUS[o.status] },
];

const groupByDay = (orders) =>
  orders.reduce((map, o) => {
    const day = new Date(o.createdAt).toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    return map.set(day, [...(map.get(day) ?? []), o]);
  }, new Map());

export default function Orders() {
  const { params, update, query } = useListParams();
  const { data, error } = useFetch(`/admin/orders?limit=20&${query}`);

  return (
    <>
      <Title>Đơn hàng</Title>
      <ExportOrders status={params.get("status")} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput
          value={params.get("q") ?? ""}
          onSearch={(q) => update({ q }, { replace: true })}
          placeholder="Mã đơn, tên, email"
        />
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
          {!data.items.length && <p>Không có đơn hàng.</p>}
          {[...groupByDay(data.items)].map(([day, orders]) => (
            <section key={day} className="mb-6">
              <h2 className="mb-2 font-bold first-letter:uppercase">
                {day} ({orders.length} đơn trên trang này)
              </h2>
              <Table rows={orders} columns={columns} />
            </section>
          ))}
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
