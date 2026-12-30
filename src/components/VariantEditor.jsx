import { useState } from "react";
import { Button, Field, input } from "./ui";

const code = (s) =>
  s
    .replace(/đ/gi, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "")
    .toUpperCase();
const split = (s) => [
  ...new Set(
    s
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  ),
];

export const newKey = () => crypto.randomUUID();

const columns = [
  ["sku", "SKU", "text"],
  ["color", "Màu", "text"],
  ["size", "Size", "text"],
  ["price", "Giá", "number"],
  ["stock", "Tồn", "number"],
];

export default function VariantEditor({ variants, onChange }) {
  const [gen, setGen] = useState({
    prefix: "",
    colors: "",
    sizes: "S,M,L,XL",
    price: "",
    stock: "10",
  });
  const bind = (k) => ({
    value: gen[k],
    onChange: (e) => setGen({ ...gen, [k]: e.target.value }),
  });

  function generate() {
    const rows = split(gen.colors).flatMap((color) =>
      split(gen.sizes)
        .filter(
          (size) => !variants.some((v) => v.color === color && v.size === size),
        )
        .map((size) => ({
          key: newKey(),
          sku: [code(gen.prefix), code(color), code(size)]
            .filter(Boolean)
            .join("-"),
          color,
          size,
          price: gen.price,
          stock: gen.stock,
        })),
    );
    onChange([...variants, ...rows]);
  }

  const edit = (key, name, value) =>
    onChange(
      variants.map((v) => (v.key === key ? { ...v, [name]: value } : v)),
    );

  return (
    <div className="space-y-3">
      <h2 className="font-bold">Phân loại và tồn kho</h2>
      <div className="grid items-end gap-2 rounded-xl bg-brand-50 p-3 sm:grid-cols-6">
        <Field label="Mã SKU gốc" {...bind("prefix")} />
        <Field label="Các màu" placeholder="Trắng,Đen" {...bind("colors")} />
        <Field label="Các size" {...bind("sizes")} />
        <Field label="Giá" type="number" {...bind("price")} />
        <Field label="Tồn" type="number" {...bind("stock")} />
        <Button type="button" variant="outline" onClick={generate}>
          Tạo nhanh
        </Button>
      </div>
      {variants.map((v) => (
        <div
          key={v.key}
          className="grid grid-cols-2 gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]"
        >
          {columns.map(([name, label, type]) => (
            <input
              key={name}
              type={type}
              required
              min={type === "number" ? (name === "price" ? 1 : 0) : undefined}
              aria-label={label}
              placeholder={label}
              value={v[name]}
              onChange={(e) => edit(v.key, name, e.target.value)}
              className={input}
            />
          ))}
          <button
            type="button"
            onClick={() => onChange(variants.filter((x) => x.key !== v.key))}
            className="text-sm font-semibold text-accent"
          >
            Xóa
          </button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          onChange([
            ...variants,
            {
              key: newKey(),
              sku: "",
              color: "",
              size: "",
              price: "",
              stock: 0,
            },
          ])
        }
      >
        Thêm dòng
      </Button>
    </div>
  );
}
