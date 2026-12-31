import { useState } from "react";
import { Button, Field } from "./ui";
import { download } from "../lib/download";

export default function ExportOrders({ status }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const query = new URLSearchParams(
    Object.entries({ from, to, status }).filter(([, v]) => v),
  );

  return (
    <div className="mb-4 flex flex-wrap items-end gap-3">
      <Field
        label="Từ ngày"
        type="date"
        value={from}
        max={to || undefined}
        onChange={(e) => setFrom(e.target.value)}
      />
      <Field
        label="Đến ngày"
        type="date"
        value={to}
        min={from || undefined}
        onChange={(e) => setTo(e.target.value)}
      />
      <Button
        variant="outline"
        onClick={() =>
          download(`/admin/export/orders?${query}`, "don-hang.xlsx")
        }
      >
        Xuất Excel
      </Button>
    </div>
  );
}
