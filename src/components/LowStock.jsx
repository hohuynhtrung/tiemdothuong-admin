import { Link } from "react-router";
import { Card } from "./ui";
import { useFetch } from "../hooks/useFetch";

export default function LowStock() {
  const { data } = useFetch("/admin/dashboard/low-stock?threshold=5");
  if (!data?.total) return null;

  return (
    <Card className="!border-accent">
      <h2 className="mb-2 font-bold text-accent">
        Sắp hết hàng ({data.total} phân loại còn từ 5 trở xuống)
      </h2>
      {data.items.map((v) => (
        <p key={v.id} className="flex justify-between gap-3 py-1 text-sm">
          <Link to={`/products/${v.product.id}`} className="text-brand-700">
            {v.product.name} ({v.color}, {v.size})
          </Link>
          <b className={v.stock === 0 ? "text-accent" : ""}>
            {v.stock === 0 ? "Hết hàng" : `Còn ${v.stock}`}
          </b>
        </p>
      ))}
    </Card>
  );
}
