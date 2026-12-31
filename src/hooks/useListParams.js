import { useSearchParams } from "react-router";

// bộ lọc và trang nằm trên URL, F5 không bị mất
export function useListParams() {
  const [params, setParams] = useSearchParams();

  function update(changes, options) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, options);
  }

  return { params, update, query: params.toString() };
}
