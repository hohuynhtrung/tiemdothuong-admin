import { Link } from "react-router";
import { Button, Card, Table } from "./ui";
import { useFetch } from "../hooks/useFetch";

export default function CouponDetail({ id, onClose }) {
  const { data, error } = useFetch(`/admin/coupons/${id}`);

  return (
    <Card className="mb-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-bold">
          {data
            ? `Mã ${data.code}: ${data.isPrivate ? "chỉ khách được chọn" : "mọi khách, dưới đây là người đã dùng"}`
            : "Chi tiết mã"}
        </h2>
        <Button variant="outline" onClick={onClose}>
          Đóng
        </Button>
      </div>
      {error && <p className="text-accent">{error}</p>}
      {data && (
        <Table
          rows={data.customers}
          columns={[
            {
              label: "Khách",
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
            { label: "Điện thoại", render: (c) => c.phone ?? "" },
            { label: "Đã dùng", render: (c) => `${c.orders.length} lần` },
            { label: "Đơn hàng", render: (c) => c.orders.join(", ") },
          ]}
        />
      )}
    </Card>
  );
}
