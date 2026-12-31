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
      { path: "profile", lazy: page(() => import("./pages/Profile")) },
      { path: "orders", lazy: page(() => import("./pages/Orders")) },
      { path: "orders/:code", lazy: page(() => import("./pages/OrderDetail")) },
      { path: "products", lazy: page(() => import("./pages/Products")) },
      { path: "products/new", lazy: page(() => import("./pages/ProductForm")) },
      { path: "products/:id", lazy: page(() => import("./pages/ProductForm")) },
      { path: "catalog", lazy: page(() => import("./pages/Catalog")) },
      { path: "customers", lazy: page(() => import("./pages/Customers")) },
      {
        path: "customers/:id",
        lazy: page(() => import("./pages/CustomerDetail")),
      },
      { path: "coupons", lazy: page(() => import("./pages/Coupons")) },
      { path: "flash-sales", lazy: page(() => import("./pages/FlashSales")) },
      { path: "chat", lazy: page(() => import("./pages/Chat")) },
      { path: "reviews", lazy: page(() => import("./pages/Reviews")) },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster position="top-right" />
  </StrictMode>,
);
