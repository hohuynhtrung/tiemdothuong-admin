import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout";
import "./index.css";

const page = (loader) => () => loader().then((m) => ({ Component: m.default }));
const loading = <p className="p-10 text-center">Đang tải...</p>;

const router = createBrowserRouter([
  {
    path: "/login",
    hydrateFallbackElement: loading,
    lazy: page(() => import("./pages/Login")),
  },
  {
    path: "/",
    Component: Layout,
    hydrateFallbackElement: loading,
    children: [
      { index: true, lazy: page(() => import("./pages/Dashboard")) },
      { path: "orders", lazy: page(() => import("./pages/Orders")) },
      { path: "orders/:code", lazy: page(() => import("./pages/OrderDetail")) },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster position="top-right" />
  </StrictMode>,
);
