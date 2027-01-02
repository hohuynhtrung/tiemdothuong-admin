import { useState } from "react";
import SearchInput from "./SearchInput";
import { useFetch } from "../hooks/useFetch";

export default function CustomerPicker({ selected, onChange }) {
  const [query, setQuery] = useState("");
  const { data } = useFetch(
    `/admin/customers?limit=8&q=${encodeURIComponent(query)}`,
  );
  const found =
    data?.items.filter((c) => !selected.some((s) => s.id === c.id)) ?? [];

  return (
    <div
      className="space-y-2 rounded-xl bg-brand-50 p-3 text-sm"
      onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
    >
      <p className="font-medium">Khách được dùng mã ({selected.length})</p>
      <div className="flex flex-wrap gap-2">
        {selected.map((c) => (
          <button
            key={c.id}
            type="button"
            title="Bỏ chọn"
            onClick={() => onChange(selected.filter((s) => s.id !== c.id))}
            className="rounded-full bg-brand-500 px-3 py-1 text-white"
          >
            {c.fullName} ×
          </button>
        ))}
      </div>
      <SearchInput
        value={query}
        onSearch={setQuery}
        placeholder="Tên, email, SĐT"
      />
      <div className="max-h-40 overflow-y-auto">
        {found.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onChange([...selected, c])}
            className="block w-full rounded-lg px-2 py-1 text-left hover:bg-white"
          >
            {c.fullName} <span className="text-ink/60">({c.email})</span>
          </button>
        ))}
      </div>
    </div>
  );
}
