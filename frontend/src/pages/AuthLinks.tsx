import { FormEvent, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { send } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { Notice } from "../components/ui";

const input = "mt-1 w-full rounded-lg border border-white/20 bg-bg2 px-3 py-3 text-ink";
const Wrap = ({ children, title }: { children: React.ReactNode; title: string }) => <div className="mx-auto max-w-md px-4 py-16"><h1 className="mb-6 text-2xl font-bold">{title}</h1>{children}</div>;

export function VerifyEmail() {
  const { lang } = useI18n(); const x = (a: string, e: string) => (lang === "ar" ? a : e); const [q] = useSearchParams();
  const [st, setSt] = useState<"wait" | "ok" | "bad">("wait"); const [msg, setMsg] = useState("");
  useEffect(() => { send("/auth/verify-email", "POST", { token: q.get("token") ?? "" }).then(() => setSt("ok")).catch((e) => { setMsg(e.message); setSt("bad"); }); }, []);
  return <Wrap title={x("تأكيد البريد الإلكتروني", "Email verification")}>{st === "wait" ? <p className="text-mute">...</p> : st === "ok" ? <Notice title={x("تم تأكيد بريدك", "Email verified")} body="" /> : <Notice tone="bad" title={x("الرابط غير صالح أو منتهي", "Link invalid or expired")} body={msg} />}<Link to="/login" className="btn btn-line mt-4">{x("تسجيل الدخول", "Log in")}</Link></Wrap>;
}

export function ForgotPassword() {
  const { lang } = useI18n(); const x = (a: string, e: string) => (lang === "ar" ? a : e);
  const [email, setEmail] = useState(""); const [done, setDone] = useState(false); const [err, setErr] = useState("");
  const go = (e: FormEvent) => { e.preventDefault(); setErr(""); send("/auth/forgot-password", "POST", { email }).then(() => setDone(true)).catch((x) => setErr(x.message)); };
  return <Wrap title={x("استعادة كلمة المرور", "Reset password")}>{done ? <Notice title={x("تحقق من بريدك", "Check your email")} body={x("إذا كان الحساب موجودًا سنرسل رابط الاستعادة (صالح لساعة).", "If the account exists, we sent a reset link (valid for one hour).")} /> :
    <form onSubmit={go} className="card grid gap-4"><label className="text-sm text-mute">{x("البريد الإلكتروني", "Email")}<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} dir="ltr" /></label>
      {err && <Notice tone="bad" title={x("تعذّر الإرسال", "Could not send")} body={err} />}<button className="btn btn-gold">{x("إرسال الرابط", "Send link")}</button></form>}</Wrap>;
}

export function ResetPassword() {
  const { lang } = useI18n(); const x = (a: string, e: string) => (lang === "ar" ? a : e); const [q] = useSearchParams();
  const [pw, setPw] = useState(""); const [done, setDone] = useState(false); const [err, setErr] = useState("");
  const go = (e: FormEvent) => { e.preventDefault(); setErr(""); send("/auth/reset-password", "POST", { token: q.get("token") ?? "", password: pw }).then(() => setDone(true)).catch((x) => setErr(x.message)); };
  return <Wrap title={x("كلمة مرور جديدة", "New password")}>{done ? <><Notice title={x("تم تغيير كلمة المرور", "Password changed")} body={x("تم إنهاء كل الجلسات القديمة.", "All previous sessions were ended.")} /><Link to="/login" className="btn btn-gold mt-4">{x("تسجيل الدخول", "Log in")}</Link></> :
    <form onSubmit={go} className="card grid gap-4"><label className="text-sm text-mute">{x("كلمة المرور (8 أحرف على الأقل)", "Password (min 8 characters)")}<input required minLength={8} type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className={input} dir="ltr" /></label>
      {err && <Notice tone="bad" title={x("تعذّر التغيير", "Could not change")} body={err} />}<button className="btn btn-gold">{x("حفظ", "Save")}</button></form>}</Wrap>;
}
