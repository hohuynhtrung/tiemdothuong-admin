import { Link } from "react-router";
import Drawer from "./Drawer";
import { Table } from "./ui";
import { useFetch } from "../hooks/useFetch";
import { dateTime, vnd } from "../lib/format";

export default function CouponDetail({ id, onClose }) {
  const { data, error } = useFetch(`/admin/coupons/${id}`);

  return (
    <Drawer title={data ? `Mã ${data.code}` : "Chi tiết mã"} onClose={onClose}>
      {error && <p className="text-accent">{error}</p>}
      {!data && !error && <p>Đang tải...</p>}
      {data && (
        <>
          <div className="space-y-1 rounded-2xl bg-brand-50 p-4">
            <p>
              Giảm:{" "}
              <b>
                {data.type === "PERCENT" ? `${data.value}%` : vnd(data.value)}
              </b>
            </p>
            <p>Đơn tối thiểu: {vnd(data.minOrder)}</p>
            <p>
              Hiệu lực: {dateTime(data.startsAt)} đến {dateTime(data.expiresAt)}
            </p>
            <p>
              Đã dùng: {data.usedCount}/{data.usageLimit}
            </p>
          </div>
          <h3 className="font-bold">
            {data.isPrivate
              ? "Tài khoản được cấp mã"
              : "Khách đã dùng mã (mã cho mọi khách)"}
          </h3>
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
              { label: "SĐT", render: (c) => c.phone ?? "" },
              {
                label: "Đã dùng",
                render: (c) => c.orders.join(", ") || "Chưa",
              },
            ]}
          />
        </>
      )}
    </Drawer>
  );
}
