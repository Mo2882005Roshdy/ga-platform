const BASE = (import.meta.env.VITE_API_URL ?? "/api/v1").replace(/\/+$/, "");
const API_ORIGIN = /^https?:\/\//i.test(BASE) ? new URL(BASE).origin : "";
export const mediaUrl = (src: string) => (src.startsWith("/") && API_ORIGIN ? `${API_ORIGIN}${src}` : src);
export async function api<T>(path: string): Promise<T> {
  const r = await fetch(`${BASE}${path}`);
  if (!r.ok) throw new Error(`${r.status}`);
  return r.json();
}
export type Stats = { closed_trades: number; winning_trades: number; losing_trades: number; win_rate: number | null;
  total_positive_pips: number; total_negative_pips: number; net_pips: number; profit_factor: number | null; max_drawdown_pips: number | null };
export type Signal = { id: number; symbol: string; side: "BUY" | "SELL"; entry: number; sl: number; tp1: number; tp2: number | null; tp3: number | null;
  rr_tp1: number | null; status: string; account_type: string; closed_price: number | null; result_pips: number | null; published_at: string };
export type Report = { id: number; brand: string; period: [string, string]; account_type: string; verification: string; include_in_stats: boolean; stats: Stats };

let accessToken: string | null = null;   // memory only; the refresh token lives in an HttpOnly cookie
export const getToken = () => accessToken;
export const setAccessToken = (t: string | null) => { accessToken = t; };
export async function refreshSession(): Promise<string | null> {
  const r = await fetch(`${BASE}/auth/refresh`, { method: "POST", credentials: "include" });
  return r.ok ? ((await r.json()) as { token: string }).token : null;
}
export const logoutServer = () => fetch(`${BASE}/auth/logout`, { method: "POST", credentials: "include" }).catch(() => null);
export async function send<T>(path: string, method: "POST", body: unknown): Promise<T> {
  const t = getToken();
  const r = await fetch(`${BASE}${path}`, { method, credentials: "include", headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const d = (data as { detail?: unknown }).detail;
    throw new Error(typeof d === "string" ? d : Array.isArray(d) ? d.map((x: { msg: string }) => x.msg).join("، ") : String(r.status));
  }
  return data as T;
}
export async function me() {
  const t = getToken(); if (!t) return null;
  const r = await fetch(`${BASE}/auth/me`, { headers: { Authorization: `Bearer ${t}` } });
  return r.ok ? ((await r.json()) as { id: number; email: string; role: string }) : null;
}

export async function authed<T>(path: string): Promise<T> {
  const t = getToken();
  const r = await fetch(`${BASE}${path}`, { headers: t ? { Authorization: `Bearer ${t}` } : {} });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export type MediaItem = { id: number; title: string; description: string; category: string; kind: "image" | "video"; src: string; related_signal_id: number | null; created_at: string };
const authHeader = (): Record<string, string> => { const t = getToken(); return t ? { Authorization: `Bearer ${t}` } : {}; };
export async function sendForm<T>(path: string, form: FormData): Promise<T> {
  const r = await fetch(`${BASE}${path}`, { method: "POST", headers: authHeader(), body: form });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const d = (data as { detail?: unknown }).detail; throw new Error(typeof d === "string" ? d : Array.isArray(d) ? d.map((x: { msg: string }) => x.msg).join(", ") : String(r.status)); }
  return data as T;
}
export async function del(path: string): Promise<void> {
  const r = await fetch(`${BASE}${path}`, { method: "DELETE", headers: authHeader() });
  if (!r.ok) throw new Error(String(r.status));
}
