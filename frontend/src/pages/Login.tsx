import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { send } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useI18n } from "../lib/i18n";
import { Notice } from "../components/ui";

export default function Login() {
  const { lang } = useI18n(); const { setToken } = useAuth(); const nav = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login"); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const ar = lang === "ar";
  const L = { login: ar ? "تسجيل الدخول" : "Log in", reg: ar ? "إنشاء حساب" : "Create account", email: ar ? "البريد الإلكتروني" : "Email", pw: ar ? "كلمة المرور (8 أحرف على الأقل)" : "Password (min 8 characters)", sw: mode === "login" ? (ar ? "ليس لديك حساب؟ أنشئ حسابًا" : "No account? Create one") : (ar ? "لديك حساب؟ سجّل الدخول" : "Have an account? Log in"), errT: ar ? "تعذّر إتمام العملية" : "Request failed" };
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try { const r = await send<{ token: string }>(`/auth/${mode}`, "POST", { email, password }); setToken(r.token); nav("/admin"); }
    catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }
  const input = "mt-1 w-full rounded-lg border border-white/20 bg-bg2 px-3 py-3 text-ink";
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">{mode === "login" ? L.login : L.reg}</h1>
      <form onSubmit={submit} className="card grid gap-4">
        <label className="text-sm text-mute">{L.email}<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} dir="ltr" /></label>
        <label className="text-sm text-mute">{L.pw}<input required minLength={8} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={input} dir="ltr" /></label>
        {err && <Notice tone="bad" title={L.errT} body={err} />}
        <button disabled={busy} className="btn btn-gold">{busy ? "..." : mode === "login" ? L.login : L.reg}</button>
        <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")} className="text-sm text-gold2 underline">{L.sw}</button>
        <Link to="/forgot-password" className="text-center text-sm text-mute underline">{ar ? "نسيت كلمة المرور؟" : "Forgot password?"}</Link>
      </form>
    </div>
  );
}
