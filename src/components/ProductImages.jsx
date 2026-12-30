import { useState } from "react";
import { Card } from "./ui";
import { api, run } from "../lib/api";

export default function ProductImages({ productId, initial }) {
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function upload(e) {
    const body = new FormData();
    for (const file of e.target.files) body.append("images", file);
    e.target.value = "";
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

  const remove = (id) =>
    run(async () => {
      await api.delete(`/admin/products/${productId}/images/${id}`);
      setImages((list) => list.filter((i) => i.id !== id));
    }, "Đã xóa ảnh");

  return (
    <Card className="mt-4">
      <h2 className="mb-3 font-bold">Ảnh sản phẩm</h2>
      <div className="flex flex-wrap gap-3">
        {images.map((img) => (
          <div key={img.id} className="text-center">
            <img
              src={img.url}
              alt=""
              className="h-28 w-24 rounded-xl object-cover"
            />
            <button
              onClick={() => remove(img.id)}
              className="text-sm font-semibold text-accent"
            >
              Xóa
            </button>
          </div>
        ))}
      </div>
      <label className="mt-3 inline-block cursor-pointer text-sm font-semibold text-brand-700">
        {busy ? "Đang tải..." : "Chọn ảnh (tối đa 6 ảnh, mỗi ảnh 2MB)"}
        <input
          type="file"
          multiple
          disabled={busy}
          accept="image/jpeg,image/png,image/webp"
          onChange={upload}
          className="sr-only"
        />
      </label>
    </Card>
  );
}
