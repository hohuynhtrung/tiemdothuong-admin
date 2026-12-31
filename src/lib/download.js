import { api, run } from "./api";

export const download = (url, filename) =>
  run(async () => {
    const { data } = await api.get(url, { responseType: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(data);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }, "Đã tải file");
