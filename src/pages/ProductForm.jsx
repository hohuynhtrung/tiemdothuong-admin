import { useEffect, useRef, useState } from "react";
import { useBlocker, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import ConfirmDialog from "../components/ConfirmDialog";
import ProductImages from "../components/ProductImages";
import VariantEditor, { newKey } from "../components/VariantEditor";
import { Button, Card, Field, Select, Title, input } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { api, run } from "../lib/api";

const toSpecs = (text) =>
  Object.fromEntries(
    text
      .split("\n")
      .filter((l) => l.includes(":"))
      .map((l) => {
        const [k, ...rest] = l.split(":");
        return [k.trim(), rest.join(":").trim()];
      }),
  );

function Form({ product, categories, brands }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: product?.name ?? "",
    description: product?.description ?? "",
    specs: Object.entries(product?.specs ?? {})
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n"),
    categoryId: product?.categoryId ?? "",
    brandId: product?.brandId ?? "",
    isFeatured: product?.isFeatured ?? false,
    isActive: product?.isActive ?? true,
  });
  const [variants, setVariants] = useState(
    () => product?.variants.map((v) => ({ ...v, key: newKey() })) ?? [],
  );
  const [pending, setPending] = useState([]);
  const [saving, setSaving] = useState(false);
  const [writing, setWriting] = useState(false);

  const snapshot = JSON.stringify([
    form,
    variants.map(({ key, ...v }) => v),
    pending.length,
  ]);
  const [baseline, setBaseline] = useState(snapshot);
  const dirty = useRef(false);
  useEffect(() => {
    dirty.current = snapshot !== baseline;
  }, [snapshot, baseline]);
  const blocker = useBlocker(() => dirty.current);

  const bind = (k) => ({
    value: form[k],
    onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })),
  });
  const check = (k) => ({
    checked: form[k],
    onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.checked })),
  });

  async function writeDescription() {
    if (!form.name.trim()) return toast.error("Nhập tên sản phẩm trước");
    setWriting(true);
    await run(async () => {
      const { data } = await api.post("/admin/ai/description", {
        name: form.name,
        specs: toSpecs(form.specs),
      });
      setForm((f) => ({ ...f, description: data.description }));
    }, "Đã tạo mô tả");
    setWriting(false);
  }

  async function create(body) {
    const { data } = await api.post("/admin/products", body);
    if (pending.length) {
      const files = new FormData();
      pending.forEach((p) => files.append("images", p.file));
      // ảnh lỗi thì sản phẩm vẫn được tạo, thêm lại ở trang sửa
      await run(() => api.post(`/admin/products/${data.id}/images`, files));
    }
    dirty.current = false;
    navigate(`/products/${data.id}`, { replace: true });
  }

  async function submit(e) {
    e.preventDefault();
    if (!variants.length) return toast.error("Cần ít nhất một phân loại");
    const body = {
      ...form,
      specs: toSpecs(form.specs),
      categoryId: Number(form.categoryId),
      brandId: Number(form.brandId),
      variants: variants.map((v) => ({
        ...v,
        price: Number(v.price),
        stock: Number(v.stock),
      })),
    };
    setSaving(true);
    await run(async () => {
      if (!product) return create(body);
      await api.put(`/admin/products/${product.id}`, body);
      setBaseline(snapshot);
    }, "Đã lưu sản phẩm");
    setSaving(false);
  }

  return (
    <>
      <Title>{product ? "Sửa sản phẩm" : "Thêm sản phẩm"}</Title>
      <form onSubmit={submit}>
        <ProductImages
          productId={product?.id}
          initial={product?.images}
          pending={pending}
          onPending={setPending}
        />
        <Card className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Tên"
            required
            maxLength={150}
            className="sm:col-span-2"
            {...bind("name")}
          />
          <Select label="Danh mục" required {...bind("categoryId")}>
            <option value="">Chọn</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select label="Brand" required {...bind("brandId")}>
            <option value="">Chọn</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </Select>
          <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
            Thông số (mỗi dòng dạng Tên: giá trị)
            <textarea className={`${input} h-24`} {...bind("specs")} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
            Mô tả
            <textarea
              required
              minLength={10}
              maxLength={5000}
              className={`${input} h-40`}
              {...bind("description")}
            />
          </label>
          <Button
            type="button"
            variant="outline"
            disabled={writing}
            onClick={writeDescription}
            className="w-fit"
          >
            {writing ? "AI đang viết..." : "Viết mô tả bằng AI"}
          </Button>
          <div className="flex items-center gap-5 text-sm">
            <label>
              <input type="checkbox" {...check("isFeatured")} /> Nổi bật
            </label>
            <label>
              <input type="checkbox" {...check("isActive")} /> Đang bán
            </label>
          </div>
        </Card>
        <Card className="mt-4">
          <VariantEditor variants={variants} onChange={setVariants} />
        </Card>
        <div className="mt-4 flex gap-3">
          <Button disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu sản phẩm"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => navigate("/products")}
          >
            Hủy
          </Button>
        </div>
      </form>
      {blocker.state === "blocked" && (
        <ConfirmDialog
          title="Xác nhận hủy?"
          message="Thông tin bạn đang nhập chưa được lưu. Bạn có muốn hủy không?"
          confirmText="Hủy bỏ"
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        />
      )}
    </>
  );
}

function Loader({ id }) {
  const { data: product, error } = useFetch(`/admin/products/${id}`);
  const { data: categories } = useFetch("/categories");
  const { data: brands } = useFetch("/brands");
  if (error) return <p className="text-accent">{error}</p>;
  if (!product || !categories || !brands) return <p>Đang tải...</p>;
  return <Form product={product} categories={categories} brands={brands} />;
}

function NewProduct() {
  const { data: categories } = useFetch("/categories");
  const { data: brands } = useFetch("/brands");
  if (!categories || !brands) return <p>Đang tải...</p>;
  return <Form categories={categories} brands={brands} />;
}

export default function ProductForm() {
  const { id } = useParams();
  return id ? <Loader key={id} id={id} /> : <NewProduct />;
}
