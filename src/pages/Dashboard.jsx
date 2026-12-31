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
import LowStock from "../components/LowStock";
import { Button } from "../components/ui";
import { download } from "../lib/download";

const RANGES = {
  "1d": "Hôm nay",
  "7d": "7 ngày",
  "30d": "30 ngày",
  "12m": "12 tháng",
};

function tick(p) {
  if (p.length === 13) return `${p.slice(11)}h`;
  if (p.length === 10) return `${p.slice(8)}/${p.slice(5, 7)}`;
  return `${p.slice(5)}/${p.slice(2, 4)}`;
}

export default function Dashboard() {
  const [range, setRange] = useState("30d");
  const { data: revenue } = useFetch(`/admin/dashboard/revenue?range=${range}`);
  const { data, error } = useFetch("/admin/dashboard/summary");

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
      <LowStock />
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold">Doanh thu</h2>
            <p className="text-2xl font-extrabold text-accent">
              {vnd((revenue ?? []).reduce((sum, r) => sum + r.revenue, 0))}
            </p>
          </div>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className={input}
          >
            {Object.entries(RANGES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            onClick={() =>
              download(
                `/admin/export/revenue?range=${range}`,
                `doanh-thu-${range}.xlsx`,
              )
            }
          >
            Xuất Excel
          </Button>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={revenue ?? []}>
            <XAxis dataKey="period" tickFormatter={tick} fontSize={12} />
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
