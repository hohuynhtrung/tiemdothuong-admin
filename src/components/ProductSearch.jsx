import { useState } from "react";
import SearchInput from "./SearchInput";
import { useFetch } from "../hooks/useFetch";
import { vnd } from "../lib/format";

function Results({ query, excluded, onPick }) {
  const { data, error, loading } = useFetch(
    `/admin/products?limit=20&q=${encodeURIComponent(query)}`,
  );
  const items =
    data?.items.filter((p) => p.isActive && !excluded.includes(p.id)) ?? [];

  return (
    <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border border-brand-200 bg-white p-1 text-sm shadow-xl">
      {loading && <p className="p-2">Đang tìm...</p>}
      {error && <p className="p-2 text-accent">{error}</p>}
      {!loading && !error && !items.length && (
        <p className="p-2">Không tìm thấy sản phẩm</p>
      )}
      {!loading &&
        items.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p)}
            className="block w-full rounded-lg px-2 py-2 text-left hover:bg-brand-50"
          >
            {p.name} <span className="text-ink/60">({vnd(p.minPrice)})</span>
          </button>
        ))}
    </div>
  );
}

export default function ProductSearch({ product, excluded, onPick }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  function pick(p) {
    onPick(p);
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="text-sm font-medium">
      <p className="mb-1">Sản phẩm</p>
      {open ? (
        <div
          className="relative"
          onBlur={(e) =>
            !e.currentTarget.contains(e.relatedTarget) && setOpen(false)
          }
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.target.tagName === "INPUT")
              e.preventDefault();
            if (e.key === "Escape") setOpen(false);
          }}
          ref={(el) =>
            el &&
            !el.contains(document.activeElement) &&
            el.querySelector("input")?.focus()
          }
        >
          <SearchInput
            value={query}
            onSearch={setQuery}
            placeholder="Gõ tên sản phẩm"
          />
          <Results query={query} excluded={excluded} onPick={pick} />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full rounded-xl border border-brand-200 px-3 py-2 text-left"
        >
          {product
            ? `${product.name} (${vnd(product.minPrice)})`
            : "Chọn sản phẩm"}
        </button>
      )}
    </div>
  );
}
