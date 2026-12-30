import { useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, Table, Title, input } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { STATUS, vnd } from "../lib/format";

export default function Dashboard() {
  const [by, setBy] = useState("day");
  const { data, error } = useFetch("/admin/dashboard/summary");
  const { data: revenue } = useFetch(`/admin/dashboard/revenue?by=${by}`);

  if (error) return <p className="text-accent">{error}</p>;
  if (!data) return <p>Đang tải...</p>;

  const cards = [
    ["Khách hàng", data.cards.customers],
    ["Đơn hôm nay", data.cards.ordersToday],
    ["Doanh thu đã giao", vnd(data.cards.revenue)],
  ];
  const counts = Object.fromEntries(
    data.ordersByStatus.map((s) => [s.status, s.count]),
  );

  return (
    <div className="space-y-6">
      <Title>Tổng quan</Title>
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <Card key={label}>
            <p className="text-sm text-ink/60">{label}</p>
            <p className="mt-2 text-2xl font-extrabold text-brand-700">
              {value}
            </p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">Doanh thu</h2>
          <select
            value={by}
            onChange={(e) => setBy(e.target.value)}
            className={input}
          >
            <option value="day">30 ngày</option>
            <option value="month">12 tháng</option>
          </select>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={revenue ?? []}>
            <XAxis
              dataKey="period"
              tickFormatter={(p) => p.slice(5)}
              fontSize={12}
            />
            <YAxis
              tickFormatter={(v) =>
                v.toLocaleString("vi-VN", { notation: "compact" })
              }
              fontSize={12}
            />
            <Tooltip formatter={(v) => [vnd(v), "Doanh thu"]} />
            <Bar dataKey="revenue" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid gap-4 sm:grid-cols-5">
        {Object.entries(STATUS).map(([key, label]) => (
          <Card key={key}>
            <p className="text-sm text-ink/60">{label}</p>
            <p className="text-xl font-bold">{counts[key] ?? 0}</p>
          </Card>
        ))}
      </div>

      <h2 className="font-bold">Bán chạy nhất</h2>
      <Table
        rowKey="productId"
        rows={data.topProducts}
        columns={[
          { label: "Sản phẩm", render: (p) => p.name },
          { label: "Đã bán", render: (p) => p.sold },
          { label: "Giá trị hàng", render: (p) => vnd(p.revenue) },
        ]}
      />
    </div>
  );
}
