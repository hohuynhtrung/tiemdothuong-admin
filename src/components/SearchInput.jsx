import { useEffect, useState } from "react";
import { input } from "./ui";

export default function SearchInput({ value, onSearch, placeholder }) {
  const [text, setText] = useState(value);
  const [previous, setPrevious] = useState(value);

  // URL đổi từ bên ngoài (nút Back, bấm menu) thì cập nhật ô nhập
  if (value !== previous) {
    setPrevious(value);
    if (value !== text.trim()) setText(value);
  }

  useEffect(() => {
    const q = text.trim();
    if (q === value) return;
    const id = setTimeout(() => onSearch(q), 400);
    return () => clearTimeout(id);
  }, [text, value, onSearch]);

  return (
    <input
      type="search"
      value={text}
      maxLength={100}
      onChange={(e) => setText(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className={`${input} w-64`}
    />
  );
}
