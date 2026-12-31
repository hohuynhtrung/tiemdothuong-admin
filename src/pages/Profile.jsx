import { useState } from "react";
import toast from "react-hot-toast";
import { Button, Card, Field, Title } from "../components/ui";
import { api, run } from "../lib/api";
import { useAuth } from "../stores/auth";

export default function Profile() {
  const user = useAuth((s) => s.user);
  const [busy, setBusy] = useState("");

  async function submit(name, action, message) {
    setBusy(name);
    const ok = await run(action, message);
    setBusy("");
    return ok;
  }

  function saveProfile(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    submit(
      "profile",
      async () => {
        const { data } = await api.patch("/users/me", {
          fullName: f.fullName,
          phone: f.phone || null,
        });
        useAuth.setState({ user: data });
      },
      "Đã cập nhật hồ sơ",
    );
  }

  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const body = new FormData();
    body.append("avatar", file);
    submit(
      "avatar",
      async () => {
        const { data } = await api.put("/users/me/avatar", body);
        useAuth.setState({ user: data });
      },
      "Đã đổi ảnh đại diện",
    );
  }

  async function changePassword(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const { confirmPassword, ...body } = Object.fromEntries(new FormData(form));
    if (confirmPassword !== body.newPassword)
      return toast.error("Mật khẩu nhập lại không khớp");
    const ok = await submit(
      "password",
      async () => {
        const { data } = await api.put("/users/me/password", body);
        useAuth.getState().setSession(data);
      },
      "Đã đổi mật khẩu",
    );
    if (ok) form.reset();
  }

  return (
    <div className="max-w-xl space-y-4">
      <Title>Tài khoản</Title>
      <Card>
        <div className="mb-4 flex items-center gap-4">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt=""
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <div className="grid h-20 w-20 place-items-center rounded-full bg-brand-100 text-2xl font-bold">
              {user.fullName[0]}
            </div>
          )}
          <label className="cursor-pointer text-sm font-semibold text-brand-700">
            {busy === "avatar" ? "Đang tải..." : "Đổi ảnh (tối đa 2MB)"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={busy === "avatar"}
              onChange={upload}
              className="sr-only"
            />
          </label>
        </div>
        <form
          onSubmit={saveProfile}
          className="flex flex-col items-start gap-3"
        >
          <p className="text-sm text-ink/60">{user.email}</p>
          <Field
            className="w-full"
            label="Họ tên"
            name="fullName"
            required
            minLength={2}
            maxLength={80}
            defaultValue={user.fullName}
          />
          <Field
            className="w-full"
            label="Số điện thoại"
            name="phone"
            pattern="0[0-9]{9}"
            defaultValue={user.phone ?? ""}
          />
          <Button disabled={busy === "profile"}>Lưu hồ sơ</Button>
        </form>
      </Card>
      <Card>
        <h2 className="mb-3 font-bold">Đổi mật khẩu</h2>
        <form
          onSubmit={changePassword}
          className="flex flex-col items-start gap-3"
        >
          <Field
            className="w-full"
            label="Mật khẩu hiện tại"
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
          />
          <Field
            className="w-full"
            label="Mật khẩu mới (ít nhất 8 ký tự, có chữ và số)"
            name="newPassword"
            type="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
          />
          <Field
            className="w-full"
            label="Nhập lại mật khẩu mới"
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
          />
          <Button disabled={busy === "password"}>Đổi mật khẩu</Button>
        </form>
      </Card>
    </div>
  );
}
