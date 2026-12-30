import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../stores/auth";

const baseURL = import.meta.env.VITE_API_URL;
export const api = axios.create({ baseURL, withCredentials: true });

let refreshing = null;

export function refreshSession() {
  refreshing ??= navigator.locks
    .request("admin-refresh", async () => {
      const { data } = await axios.post(`${baseURL}/auth/refresh`, null, {
        withCredentials: true,
      });
      useAuth.getState().setSession(data);
      return data.accessToken;
    })
    .catch((err) => {
      useAuth.getState().clear();
      throw err;
    })
    .finally(() => (refreshing = null));
  return refreshing;
}

api.interceptors.request.use((config) => {
  const token = useAuth.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  if (
    response?.status !== 401 ||
    config._retried ||
    config.url.startsWith("/auth/")
  )
    throw error;
  config._retried = true;
  await refreshSession();
  return api(config);
});

export const errorMessage = (err) => {
  const details = Object.values(err.response?.data?.details ?? {})
    .flat()
    .join(", ");
  const message = err.response?.data?.message ?? "Không kết nối được máy chủ";
  return details ? `${message}: ${details}` : message;
};

export async function run(action, message) {
  try {
    await action();
    if (message) toast.success(message);
    return true;
  } catch (err) {
    toast.error(errorMessage(err));
    return false;
  }
}
