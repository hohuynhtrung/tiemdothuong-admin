import { useState } from "react";
import toast from "react-hot-toast";
import { Card } from "./ui";
import { api, run } from "../lib/api";

export default function ProductImages({
  productId,
  initial = [],
  pending,
  onPending,
}) {
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function choose(e) {
    const files = [...e.target.files];
    e.target.value = "";
    if (files.some((f) => f.size > 2 * 1024 * 1024))
      return toast.error("Mỗi ảnh tối đa 2MB");
    if (files.length + (productId ? 0 : pending.length) > 6)
      return toast.error("Tối đa 6 ảnh một lần");

    if (!productId) {
      // sản phẩm mới: giữ lại, tải lên khi lưu
      return onPending([
        ...pending,
        ...files.map((file) => ({ file, url: URL.createObjectURL(file) })),
      ]);
    }
    const body = new FormData();
    files.forEach((f) => body.append("images", f));
    setBusy(true);
    await run(async () => {
      const { data } = await api.post(
        `/admin/products/${productId}/images`,
        body,
      );
      setImages(data);
    }, "Đã tải ảnh");
    setBusy(false);
  }

  function remove(img) {
    if (!productId) {
      URL.revokeObjectURL(img.url);
      return onPending(pending.filter((p) => p.url !== img.url));
    }
    run(async () => {
      await api.delete(`/admin/products/${productId}/images/${img.id}`);
      setImages((list) => list.filter((i) => i.id !== img.id));
    }, "Đã xóa ảnh");
  }

  return (
    <Card className="mb-4">
      <h2 className="mb-3 font-bold">Ảnh sản phẩm</h2>
      <div className="flex flex-wrap gap-3">
        {(productId ? images : pending).map((img) => (
          <div key={img.url} className="text-center">
            <img
              src={img.url}
              alt=""
              className="h-28 w-24 rounded-xl object-cover"
            />
            <button
              type="button"
              onClick={() => remove(img)}
              className="text-sm font-semibold text-accent"
            >
              Xóa
            </button>
          </div>
        ))}
      </div>
      <label className="relative mt-3 inline-block cursor-pointer text-sm font-semibold text-brand-700">
        {busy ? "Đang tải..." : "Chọn ảnh (tối đa 6 ảnh, mỗi ảnh 2MB)"}
        <input
          type="file"
          multiple
          disabled={busy}
          accept="image/jpeg,image/png,image/webp"
          onChange={choose}
          className="sr-only"
        />
      </label>
    </Card>
  );
}
