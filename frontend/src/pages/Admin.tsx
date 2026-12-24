import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, send, Signal } from "../lib/api";
import { isAdmin, useAuth } from "../lib/auth";
import { useI18n } from "../lib/i18n";
import { Badge, Notice, Skeleton } from "../components/ui";
import AdminExtras from "./AdminExtras";
import MediaAdmin from "./MediaAdmin";

const num = (v: string) => (v === "" ? null : Number(v));
const input = "mt-1 w-full rounded-lg border border-white/20 bg-bg2 px-3 py-2 text-ink";

function CloseRow({ s, L }: { s: Signal; L: Record<string, string> }) {
  const qc = useQueryClient(); const [status, setStatus] = useState("tp_hit"); const [price, setPrice] = useState("");
  const m = useMutation({ mutationFn: () => send(`/signals/${s.id}/close`, "POST", { status, closed_price: num(price) }), onSuccess: () => qc.invalidateQueries() });
  return (
    <li className="card">
      <div className="mb-3 flex items-center gap-2"><b className="font-num" dir="ltr">{s.symbol}</b><Badge tone={s.side === "BUY" ? "ok" : "bad"}>{s.side}</Badge>
        <span className="font-num text-sm text-mute" dir="ltr">@ {s.entry} · SL {s.sl} · TP1 {s.tp1}</span></div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs text-mute">{L.status}<select value={status} onChange={(e) => setStatus(e.target.value)} className={input}>
          {["tp_hit", "sl_hit", "closed_manually", "cancelled"].map((k) => <option key={k} value={k}>{L[k]}</option>)}</select></label>
        {status !== "cancelled" && <label className="text-xs text-mute">{L.close}<input type="number" step="any" value={price} onChange={(e) => setPrice(e.target.value)} className={input} dir="ltr" /></label>}
        <button className="btn btn-gold" disabled={m.isPending || (status !== "cancelled" && price === "")} onClick={() => m.mutate()}>{L.closeBtn}</button>
      </div>
      {m.isError && <p role="alert" className="mt-2 text-sm text-bad">{(m.error as Error).message}</p>}
    </li>
  );
}

export default function Admin() {
  const { lang } = useI18n(); const { user, loading } = useAuth(); const qc = useQueryClient(); const ar = lang === "ar";
  const L: Record<string, string> = ar ? { title: "لوحة التحكم", pub: "نشر توصية", symbol: "الأداة", side: "الاتجاه", entry: "الدخول", sl: "وقف الخسارة", acc: "نوع الحساب", live: "حقيقي", demo: "تجريبي", hypothetical: "افتراضي", publish: "نشر التوصية", ok: "تم نشر التوصية", open: "توصيات نشطة", none: "لا توجد توصيات نشطة", status: "الحالة", close: "سعر الإغلاق", closeBtn: "إغلاق التوصية", tp_hit: "تحقق الهدف", sl_hit: "ضرب الوقف", closed_manually: "إغلاق يدوي", cancelled: "إلغاء", denyT: "غير مسموح", denyB: "هذه الصفحة للإدارة فقط.", login: "سجّل الدخول", hint: "النتيجة بالنقاط بتتحسب تلقائيًا من سعر الإغلاق." }
    : { title: "Admin panel", pub: "Publish a signal", symbol: "Instrument", side: "Side", entry: "Entry", sl: "Stop loss", acc: "Account type", live: "Live", demo: "Demo", hypothetical: "Hypothetical", publish: "Publish signal", ok: "Signal published", open: "Active signals", none: "No active signals", status: "Status", close: "Close price", closeBtn: "Close signal", tp_hit: "TP hit", sl_hit: "SL hit", closed_manually: "Closed manually", cancelled: "Cancel", denyT: "Access denied", denyB: "This page is for administrators only.", login: "Log in", hint: "Pips are calculated automatically from the close price." };
  const inst = useQuery({ queryKey: ["instruments"], queryFn: () => api<{ symbol: string }[]>("/instruments") });
  const active = useQuery({ queryKey: ["signals", "active"], queryFn: () => api<Signal[]>("/signals?status=active") });
  const [f, setF] = useState({ symbol: "XAUUSD", side: "BUY", entry: "", sl: "", tp1: "", tp2: "", tp3: "", account_type: "live" });
  const set = (k: string, v: string) => setF({ ...f, [k]: v });
  const pub = useMutation({ mutationFn: () => send("/signals", "POST", { ...f, entry: Number(f.entry), sl: Number(f.sl), tp1: Number(f.tp1), tp2: num(f.tp2), tp3: num(f.tp3) }),
    onSuccess: () => { qc.invalidateQueries(); setF({ ...f, entry: "", sl: "", tp1: "", tp2: "", tp3: "" }); } });
  if (loading) return <div className="mx-auto max-w-3xl p-8"><Skeleton /></div>;
  if (!isAdmin(user)) return <div className="mx-auto max-w-xl px-4 py-16"><Notice tone="bad" title={L.denyT} body={L.denyB} /><Link to="/login" className="btn btn-gold mt-4">{L.login}</Link></div>;
  const submit = (e: FormEvent) => { e.preventDefault(); pub.mutate(); };
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-2">
      <section><h1 className="mb-6 text-2xl font-bold">{L.pub}</h1>
        <form onSubmit={submit} className="card grid grid-cols-2 gap-4">
          <label className="text-xs text-mute">{L.symbol}<select value={f.symbol} onChange={(e) => set("symbol", e.target.value)} className={input}>{(inst.data ?? [{ symbol: "XAUUSD" }]).map((i) => <option key={i.symbol}>{i.symbol}</option>)}</select></label>
          <label className="text-xs text-mute">{L.side}<select value={f.side} onChange={(e) => set("side", e.target.value)} className={input}><option>BUY</option><option>SELL</option></select></label>
          {([["entry", L.entry], ["sl", L.sl], ["tp1", "TP1"], ["tp2", "TP2"], ["tp3", "TP3"]] as const).map(([k, label]) => (
            <label key={k} className="text-xs text-mute">{label}<input required={["entry", "sl", "tp1"].includes(k)} type="number" step="any" value={f[k]} onChange={(e) => set(k, e.target.value)} className={input} dir="ltr" /></label>))}
          <label className="text-xs text-mute">{L.acc}<select value={f.account_type} onChange={(e) => set("account_type", e.target.value)} className={input}>{["live", "demo", "hypothetical"].map((k) => <option key={k} value={k}>{L[k]}</option>)}</select></label>
          <button className="btn btn-gold col-span-2" disabled={pub.isPending}>{L.publish}</button>
          {pub.isError && <p role="alert" className="col-span-2 text-sm text-bad">{(pub.error as Error).message}</p>}
          {pub.isSuccess && <p role="status" className="col-span-2 text-sm text-ok">{L.ok}</p>}
        </form></section>
      <section><h2 className="mb-1 text-2xl font-bold">{L.open}</h2><p className="mb-6 text-xs text-mute">{L.hint}</p>
        {active.isLoading ? <Skeleton /> : active.data?.length ? <ul className="grid gap-4">{active.data.map((s) => <CloseRow key={s.id} s={s} L={L} />)}</ul> : <Notice title={L.none} body="" />}
      </section>
      <AdminExtras />
      <MediaAdmin />
    </div>
  );
}
