import { dateTime, vnd } from "../lib/format";

export default function Invoice({ order }) {
  const a = order.shippingAddress;
  return (
    <div className="hidden text-sm print:block">
      <h1 className="text-xl font-bold">Tiệm đồ thường</h1>
      <p>
        Hóa đơn {order.code}, ngày {dateTime(order.createdAt)}
      </p>
      <p className="mt-3">
        {a.recipient}, {a.phone}
      </p>
      <p>
        {[a.street, a.ward, a.district, a.province].filter(Boolean).join(", ")}
      </p>
      <table className="mt-4 w-full border-collapse [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:p-2">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>SL</th>
            <th>Đơn giá</th>
            <th>Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i) => (
            <tr key={i.id}>
              <td>
                {i.productName} ({i.color}, {i.size})
              </td>
              <td>{i.quantity}</td>
              <td>{vnd(i.price)}</td>
              <td>{vnd(i.price * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 text-right">
        <p>Tạm tính: {vnd(order.subtotal)}</p>
        <p>Giảm giá: -{vnd(order.discount)}</p>
        <p>Phí ship: {vnd(order.shippingFee)}</p>
        <p className="text-lg font-bold">Tổng cộng: {vnd(order.total)}</p>
      </div>
    </div>
  );
}
