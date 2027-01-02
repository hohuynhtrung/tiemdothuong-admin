import { useState } from "react";
import MoneyInput from "./MoneyInput";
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

export default function VariantEditor({ variants, onChange }) {
  const [gen, setGen] = useState({
    prefix: "",
    colors: "",
    sizes: "S,M,L,XL",
    price: "",
    stock: "",
  });
  const bind = (k) => ({
    value: gen[k],
    onChange: (e) => setGen({ ...gen, [k]: e.target.value }),
  });

  // điền giá, tồn đã nhập vào dòng có sẵn và tạo thêm dòng còn thiếu
  function generate() {
    const combos = split(gen.colors).flatMap((color) =>
      split(gen.sizes).map((size) => ({ color, size })),
    );
    const same = (a, b) => a.color === b.color && a.size === b.size;
    const updated = variants.map((v) =>
      !combos.length || combos.some((c) => same(c, v))
        ? {
            ...v,
            ...(gen.price && { price: gen.price }),
            ...(gen.stock && { stock: gen.stock }),
          }
        : v,
    );
    const added = combos
      .filter((c) => !variants.some((v) => same(c, v)))
      .map(({ color, size }) => ({
        key: newKey(),
        sku: [code(gen.prefix), code(color), code(size)]
          .filter(Boolean)
          .join("-"),
        color,
        size,
        price: gen.price,
        stock: gen.stock || 10,
      }));
    onChange([...updated, ...added]);
  }

  const edit = (key, name, value) =>
    onChange(
      variants.map((v) => (v.key === key ? { ...v, [name]: value } : v)),
    );

  const cell = (v, name, label, type = "text") => (
    <input
      type={type}
      required
      min={type === "number" ? 0 : undefined}
      aria-label={label}
      placeholder={label}
      value={v[name]}
      onChange={(e) => edit(v.key, name, e.target.value)}
      className={input}
    />
  );

  return (
    <div className="space-y-3">
      <h2 className="font-bold">Phân loại và tồn kho</h2>
      <div className="grid items-end gap-2 rounded-xl bg-brand-50 p-3 sm:grid-cols-3">
        <Field label="Mã SKU gốc" {...bind("prefix")} />
        <Field label="Các màu" placeholder="Trắng,Đen" {...bind("colors")} />
        <Field label="Các size" {...bind("sizes")} />
        <MoneyInput
          label="Giá"
          value={gen.price}
          onChange={(price) => setGen({ ...gen, price })}
        />
        <Field label="Tồn" type="number" min="0" {...bind("stock")} />
        <Button type="button" variant="outline" onClick={generate}>
          Tạo nhanh
        </Button>
      </div>
      {variants.map((v) => (
        <div
          key={v.key}
          className="grid grid-cols-2 gap-2 sm:grid-cols-[2fr_1fr_1fr_1.5fr_1fr_auto]"
        >
          {cell(v, "sku", "SKU")}
          {cell(v, "color", "Màu")}
          {cell(v, "size", "Size")}
          <MoneyInput
            aria-label="Giá"
            required
            value={v.price}
            onChange={(price) => edit(v.key, "price", price)}
          />
          {cell(v, "stock", "Tồn", "number")}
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
