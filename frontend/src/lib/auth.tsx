import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { logoutServer, me, refreshSession, setAccessToken } from "./api";
type U = { id: number; email: string; role: string } | null;
const C = createContext<{ user: U; loading: boolean; setToken: (t: string | null) => void }>(null!);
export const useAuth = () => useContext(C);
export const isAdmin = (u: U) => !!u && ["admin", "super_admin"].includes(u.role);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<U>(null); const [loading, setLoading] = useState(true);
  useEffect(() => {
    try { localStorage.removeItem("token"); } catch { /* old storage key */ }
    refreshSession().then((t) => { setAccessToken(t); return t ? me() : null; }).then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);
  const setToken = (t: string | null) => {
    setAccessToken(t);
    if (!t) { logoutServer(); setUser(null); return; }
    me().then(setUser);
  };
  return <C.Provider value={{ user, loading, setToken }}>{children}</C.Provider>;
}
