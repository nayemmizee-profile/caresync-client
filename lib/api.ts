import { API_URL } from "./constants";

/** Call the Express API with the BetterAuth session cookie. */
export async function apiFetch(path: string, init: RequestInit = {}) {
  return fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init.headers || {}) },
    ...init,
  });
}

export async function apiJson<T = any>(path: string, init: RequestInit = {}): Promise<{ res: Response; data: T }> {
  const res = await apiFetch(path, init);
  const data = (await res.json().catch(() => ({}))) as T;
  return { res, data };
}
