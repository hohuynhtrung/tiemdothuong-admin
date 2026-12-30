export const input =
  "rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500";

export function Button({ variant = "primary", className = "", ...props }) {
  const style =
    variant === "primary"
      ? "bg-accent text-white"
      : "border border-brand-500 bg-white text-brand-700";
  return (
    <button
      {...props}
      className={`rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-50 ${style} ${className}`}
    />
  );
}

export const Card = ({ className = "", ...props }) => (
  <div
    {...props}
    className={`rounded-2xl border border-brand-100 bg-white p-5 ${className}`}
  />
);

export const Title = ({ children }) => (
  <h1 className="mb-6 text-2xl font-extrabold underline decoration-accent decoration-[3px] underline-offset-8">
    {children}
  </h1>
);

export function Table({ columns, rows, rowKey = "id" }) {
  return (
    <Card className="overflow-x-auto p-0!">
      <table className="w-full text-left text-sm">
        <thead className="bg-brand-100">
          <tr>
            {columns.map((c) => (
              <th key={c.label} className="whitespace-nowrap px-4 py-3">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-100">
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((c) => (
                <td key={c.label} className="px-4 py-3">
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <p className="p-6 text-center text-ink/60">Không có dữ liệu.</p>
      )}
    </Card>
  );
}

export function Pagination({ pagination, onChange }) {
  const { page, totalPages, total } = pagination;
  return (
    <div className="mt-4 flex items-center justify-end gap-3 text-sm">
      <span>
        {total} kết quả, trang {page}/{totalPages || 1}
      </span>
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Trước
      </Button>
      <Button
        variant="outline"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Sau
      </Button>
    </div>
  );
}

export const Field = ({ label, className = "", ...props }) => (
  <label className={`flex flex-col gap-1 text-sm font-medium ${className}`}>
    {label}
    <input {...props} className={input} />
  </label>
);

export const Select = ({ label, children, className = "", ...props }) => (
  <label className={`flex flex-col gap-1 text-sm font-medium ${className}`}>
    {label}
    <select {...props} className={input}>
      {children}
    </select>
  </label>
);
