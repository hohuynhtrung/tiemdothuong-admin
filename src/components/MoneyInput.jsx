import { useState } from "react";
import { input } from "./ui";

export default function MoneyInput({
  label,
  name,
  value,
  defaultValue,
  onChange,
  className = "",
  ...props
}) {
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const raw = String(value ?? inner);

  function change(e) {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
    setInner(digits);
    onChange?.(digits);
  }

  return (
    <label className={`flex flex-col gap-1 text-sm font-medium ${className}`}>
      {label}
      <span className="relative block">
        <input
          {...props}
          inputMode="numeric"
          value={raw ? Number(raw).toLocaleString("vi-VN") : ""}
          onChange={change}
          className={`${input} w-full pr-12`}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink/50">
          VNĐ
        </span>
      </span>
      {name && <input type="hidden" name={name} value={raw} />}
    </label>
  );
}
