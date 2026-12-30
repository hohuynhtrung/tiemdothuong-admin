import { useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { Button, Card, Title, input } from "../components/ui";
import { api, run } from "../lib/api";
import { useAuth } from "../stores/auth";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setLoading(true);
    await run(async () => {
      const { data } = await api.post("/auth/login", body);
      if (data.user.role !== "ADMIN") {
        await api.post("/auth/logout");
        return toast.error("Tài khoản không có quyền quản trị");
      }
      useAuth.getState().setSession(data);
      toast.success("Đăng nhập thành công");
      navigate("/", { replace: true });
    });
    setLoading(false);
  }

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-sm !p-8">
        <Title>Quản trị</Title>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            className={input}
          />
          <input
            name="password"
            type="password"
            required
            placeholder="Mật khẩu"
            className={input}
          />
          <Button disabled={loading}>
            {loading ? "Đang xử lý..." : "Đăng nhập"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
