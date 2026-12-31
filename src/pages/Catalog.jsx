import { useState } from "react";
import { Button, Field, Select, Table, Title } from "../components/ui";
import { useFetch } from "../hooks/useFetch";
import { api, run } from "../lib/api";
import { confirm } from "../stores/confirm";

function Section({ title, type, imageField, imagePath, tree }) {
  const { data, reload } = useFetch(`/${type}`);
  const [editing, setEditing] = useState(null);
  const [version, setVersion] = useState(0);

  async function mutate(action, message) {
    const ok = await run(action, message);
    reload();
    return ok;
  }

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = { name: form.get("name") };
    if (tree) body.parentId = Number(form.get("parentId")) || null;
    const ok = await mutate(
      () =>
        editing
          ? api.put(`/admin/${type}/${editing.id}`, body)
          : api.post(`/admin/${type}`, body),
      "Đã lưu",
    );
    if (ok) {
      setEditing(null);
      setVersion((v) => v + 1);
    }
  }

  function upload(id, file) {
    if (!file) return;
    const body = new FormData();
    body.append("image", file);
    mutate(
      () => api.put(`/admin/${type}/${id}/${imagePath}`, body),
      "Đã tải ảnh",
    );
  }

  async function remove(row) {
    const ok = await confirm({
      title: "Xóa?",
      message: `Bạn có muốn xóa "${row.name}" không?`,
      confirmText: "Xóa",
    });
    if (ok) mutate(() => api.delete(`/admin/${type}/${row.id}`), "Đã xóa");
  }

  return (
    <section>
      <h2 className="mb-3 font-bold">{title}</h2>
      <form
        key={editing?.id ?? version}
        onSubmit={submit}
        className="mb-3 flex flex-wrap items-end gap-2"
      >
        <Field
          label="Tên"
          name="name"
          required
          maxLength={150}
          defaultValue={editing?.name}
        />
        {tree && (
          <Select
            label="Danh mục cha"
            name="parentId"
            defaultValue={editing?.parentId ?? ""}
          >
            <option value="">Không có</option>
            {data
              ?.filter((c) => c.id !== editing?.id)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </Select>
        )}
        <Button>{editing ? "Cập nhật" : "Thêm"}</Button>
        {editing && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setEditing(null)}
          >
            Hủy
          </Button>
        )}
      </form>
      <Table
        rows={data ?? []}
        columns={[
          {
            label: "Ảnh",
            render: (r) =>
              r[imageField] && (
                <img
                  src={r[imageField]}
                  alt=""
                  className="h-10 w-10 rounded object-cover"
                />
              ),
          },
          { label: "Tên", render: (r) => r.name },
          {
            label: "",
            render: (r) => (
              <div className="flex gap-3 font-semibold">
                <label className="cursor-pointer text-brand-700">
                  Đổi ảnh
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      upload(r.id, e.target.files[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                <button
                  onClick={() => setEditing(r)}
                  className="text-brand-700"
                >
                  Sửa
                </button>
                <button onClick={() => remove(r)} className="text-accent">
                  Xóa
                </button>
              </div>
            ),
          },
        ]}
      />
    </section>
  );
}

export default function Catalog() {
  return (
    <>
      <Title>Danh mục và brand</Title>
      <div className="space-y-8">
        <Section
          title="Danh mục"
          type="categories"
          imageField="imageUrl"
          imagePath="image"
          tree
        />
        <Section
          title="Brand"
          type="brands"
          imageField="logoUrl"
          imagePath="logo"
        />
      </div>
    </>
  );
}
