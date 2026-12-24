import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, Signal } from "../lib/api";
import { Badge, Notice, Skeleton } from "../components/ui";
import { useI18n } from "../lib/i18n";

const T = {
  ar: { title: "التوصيات", sub: "كل توصية بتتسجل بمستويات واضحة ونتيجتها بالنقاط بعد الإغلاق.", all: "الكل", st: { active: "نشطة", tp_hit: "تحقق الهدف", sl_hit: "ضرب الوقف", closed_manually: "أُغلقت يدويًا", cancelled: "ملغاة" },
    entry: "الدخول", sl: "وقف الخسارة", rr: "العائد/المخاطرة", close: "سعر الإغلاق", res: "النتيجة", pips: "نقطة", acc: { live: "حقيقي", demo: "تجريبي", hypothetical: "افتراضي" },
    emptyT: "لا توجد توصيات هنا حاليًا", emptyB: "ستظهر التوصيات عند نشرها من لوحة الأدمن. لا نعرض أي توصيات تجريبية.", errT: "تعذّر تحميل التوصيات", errB: "تأكد أن الـ API شغال على المنفذ 8000 ثم أعد المحاولة." },
  en: { title: "Signals", sub: "Every signal is logged with clear levels and its result in pips after closing.", all: "All", st: { active: "Active", tp_hit: "TP hit", sl_hit: "SL hit", closed_manually: "Closed manually", cancelled: "Cancelled" },
    entry: "Entry", sl: "Stop loss", rr: "Risk/Reward", close: "Close price", res: "Result", pips: "pips", acc: { live: "Live", demo: "Demo", hypothetical: "Hypothetical" },
    emptyT: "No signals here yet", emptyB: "Signals appear once published from the admin panel. We never show sample signals.", errT: "Could not load signals", errB: "Make sure the API is running on port 8000, then retry." },
};
const tone = (s: string) => (s === "active" ? "gold" : s === "tp_hit" ? "ok" : s === "sl_hit" ? "bad" : "mute") as "gold" | "ok" | "bad" | "mute";

export default function Signals() {
  const { lang } = useI18n(); const l = T[lang]; const [f, setF] = useState("");
  const q = useQuery({ queryKey: ["signals", f], queryFn: () => api<Signal[]>(`/signals${f ? `?status=${f}` : ""}`) });
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold">{l.title}</h1><p className="mt-2 text-mute">{l.sub}</p>
      <div role="tablist" className="mt-6 flex flex-wrap gap-2">{[["", l.all], ...Object.entries(l.st)].map(([k, v]) => (
        <button key={k} role="tab" aria-selected={f === k} onClick={() => setF(k)} className={`btn !py-2 ${f === k ? "btn-gold" : "btn-line"}`}>{v}</button>))}</div>
      <div className="mt-6 grid gap-4 md:grid-cols-2" aria-live="polite">
        {q.isLoading ? <><Skeleton /><Skeleton /></> : q.isError ? <Notice tone="bad" title={l.errT} body={l.errB} />
          : q.data!.length === 0 ? <Notice title={l.emptyT} body={l.emptyB} />
          : q.data!.map((s) => (
            <article key={s.id} className="card">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <b className="font-num text-lg" dir="ltr">{s.symbol}</b><Badge tone={s.side === "BUY" ? "ok" : "bad"}>{s.side}</Badge>
                <Badge tone={tone(s.status)}>{l.st[s.status as "active"]}</Badge><Badge>{l.acc[s.account_type as "live"]}</Badge></div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm" dir="ltr">
                {[[l.entry, s.entry], [l.sl, s.sl], ["TP1", s.tp1], ["TP2", s.tp2], ["TP3", s.tp3], [l.rr, s.rr_tp1 ? `1:${s.rr_tp1}` : null]].map(([k, v]) => v == null ? null : (
                  <div key={String(k)} className="flex justify-between border-b border-white/5 py-1"><dt className="text-mute">{k}</dt><dd className="font-num">{v}</dd></div>))}
              </dl>
              {s.result_pips != null && <p className="mt-3 text-sm">{l.close}: <span className="font-num" dir="ltr">{s.closed_price}</span> · {l.res}: <b dir="ltr" className={`font-num ${s.result_pips >= 0 ? "text-ok" : "text-bad"}`}>{s.result_pips > 0 ? "+" : ""}{s.result_pips} {l.pips}</b></p>}
              <time className="mt-2 block text-xs text-mute" dir="ltr">{new Date(s.published_at).toLocaleString()}</time>
            </article>))}
      </div>
    </div>
  );
}
