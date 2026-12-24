import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, Report, Stats } from "../lib/api";
import { Badge, Notice, Skeleton } from "../components/ui";
import { useI18n } from "../lib/i18n";

const T = {
  ar: { title: "الأداء والنتائج", sub: "كل الأرقام بتتحسب من صفقات مسجّلة في قاعدة البيانات.", periods: [["", "كل الفترات"], ["today", "اليوم"], ["week", "هذا الأسبوع"], ["month", "هذا الشهر"], ["custom", "فترة مخصصة"]],
    from: "من", to: "إلى", acc: { live: "حقيقي", demo: "تجريبي", hypothetical: "افتراضي" }, rec: "الحساب", closed: "صفقات مغلقة", win: "رابحة", lose: "خاسرة", rate: "نسبة الربح",
    pos: "نقاط الربح", neg: "نقاط الخسارة", net: "الصافي بالنقاط", pf: "Profit Factor", dd: "أقصى تراجع", nodata: "بيانات غير كافية",
    emptyT: "لا توجد صفقات مغلقة في هذه الفترة", emptyB: "جرّب فترة أخرى أو نوع حساب آخر. لن نعرض أرقامًا غير مسجّلة.", errT: "تعذّر تحميل البيانات", errB: "تأكد أن الـ API شغال على المنفذ 8000 ثم أعد المحاولة.",
    reports: "تقارير ملخصة", summary: "تقرير ملخص", unv: "غير موثّق", att: "مقدَّم من الإدارة", ver: "موثّق", excl: "غير محتسب في الإحصائيات الرسمية",
    incl: "محتسب في الإحصائيات", repNote: "التقرير يحتوي أرقام الصفقات فقط بدون أسعار دخول أو خروج أو توقيت.", trades: "صفقة" },
  en: { title: "Performance & results", sub: "Every figure is calculated from trades recorded in the database.", periods: [["", "All time"], ["today", "Today"], ["week", "This week"], ["month", "This month"], ["custom", "Custom range"]],
    from: "From", to: "To", acc: { live: "Live", demo: "Demo", hypothetical: "Hypothetical" }, rec: "Account", closed: "Closed trades", win: "Winning", lose: "Losing", rate: "Win rate",
    pos: "Positive pips", neg: "Negative pips", net: "Net pips", pf: "Profit factor", dd: "Max drawdown", nodata: "Insufficient data",
    emptyT: "No closed trades in this period", emptyB: "Try another period or account type. We never show unrecorded numbers.", errT: "Could not load data", errB: "Make sure the API is running on port 8000, then retry.",
    reports: "Summary reports", summary: "Summary report", unv: "Unverified", att: "Admin attested", ver: "Verified", excl: "Not included in official stats",
    incl: "Included in stats", repNote: "This report lists trade results only, without entry/exit prices or timestamps.", trades: "trades" },
};

function StatGrid({ s, l }: { s: Stats; l: typeof T.ar }) {
  const n = (v: number | null, suf = "") => (v === null ? l.nodata : `${v}${suf}`);
  const items: [string, string, string?][] = [[l.closed, String(s.closed_trades)], [l.win, String(s.winning_trades), "text-ok"], [l.lose, String(s.losing_trades), "text-bad"],
    [l.rate, n(s.win_rate, "%")], [l.pos, `+${s.total_positive_pips}`, "text-ok"], [l.neg, String(s.total_negative_pips), "text-bad"],
    [l.net, `${s.net_pips > 0 ? "+" : ""}${s.net_pips}`, s.net_pips >= 0 ? "text-ok" : "text-bad"], [l.pf, n(s.profit_factor)], [l.dd, n(s.max_drawdown_pips)]];
  return <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">{items.map(([k, v, c]) => (
    <div key={k} className="card !p-4"><dt className="text-xs text-mute">{k}</dt><dd className={`mt-1 font-num text-xl font-bold ${c ?? ""}`} dir="ltr">{v}</dd></div>))}</dl>;
}

export default function Results() {
  const { lang } = useI18n(); const l = T[lang];
  const [period, setPeriod] = useState(""); const [acc, setAcc] = useState("live"); const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  const qs = new URLSearchParams({ account_type: acc });
  if (period === "custom") { if (from) qs.set("start", from); if (to) qs.set("end", to); } else if (period) qs.set("period", period);
  const perf = useQuery({ queryKey: ["perf", qs.toString()], queryFn: () => api<{ stats: Stats }>(`/performance?${qs}`) });
  const reps = useQuery({ queryKey: ["reports"], queryFn: () => api<Report[]>("/reports") });
  const vlabel = (v: string) => (v === "verified" ? [l.ver, "ok"] : v === "admin_attested" ? [l.att, "gold"] : [l.unv, "mute"]) as [string, "ok" | "gold" | "mute"];
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold">{l.title}</h1><p className="mt-2 text-mute">{l.sub}</p>
      <div className="mt-6 flex flex-wrap items-end gap-3">
        <div role="tablist" className="flex flex-wrap gap-2">{l.periods.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={period === k} onClick={() => setPeriod(k)} className={`btn !py-2 ${period === k ? "btn-gold" : "btn-line"}`}>{label}</button>))}</div>
        <label className="text-xs text-mute">{l.rec}<select value={acc} onChange={(e) => setAcc(e.target.value)} className="ms-2 rounded-lg border border-white/20 bg-bg2 px-3 py-2 text-sm text-ink">
          {Object.entries(l.acc).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        {period === "custom" && <>
          <label className="text-xs text-mute">{l.from}<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="ms-2 rounded-lg border border-white/20 bg-bg2 px-2 py-2 text-ink" /></label>
          <label className="text-xs text-mute">{l.to}<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="ms-2 rounded-lg border border-white/20 bg-bg2 px-2 py-2 text-ink" /></label></>}
      </div>
      <section className="mt-6" aria-live="polite">
        {perf.isLoading ? <Skeleton /> : perf.isError ? <Notice tone="bad" title={l.errT} body={l.errB} />
          : perf.data!.stats.closed_trades === 0 ? <Notice title={l.emptyT} body={l.emptyB} />
          : <><div className="mb-3"><Badge tone="gold">{l.acc[acc as "live"]}</Badge></div><StatGrid s={perf.data!.stats} l={l} /></>}
      </section>
      <h2 className="mb-4 mt-14 text-2xl font-bold">{l.reports}</h2>
      {reps.isLoading ? <Skeleton /> : reps.isError ? <Notice tone="bad" title={l.errT} body={l.errB} /> : (
        <div className="grid gap-6">{reps.data!.map((r) => { const [vt, tone] = vlabel(r.verification); return (
          <article key={r.id} className="card">
            <div className="mb-4 flex flex-wrap items-center gap-2"><h3 className="font-bold">{r.brand}</h3><span className="font-num text-xs text-mute" dir="ltr">{r.period[0]} → {r.period[1]}</span>
              <Badge tone="gold">{l.summary}</Badge><Badge>{l.acc[r.account_type as "live"]}</Badge><Badge tone={tone}>{vt}</Badge>
              <Badge tone={r.include_in_stats ? "ok" : "mute"}>{r.include_in_stats ? l.incl : l.excl}</Badge></div>
            <StatGrid s={r.stats} l={l} /><p className="mt-3 text-xs text-mute">{l.repNote}</p>
          </article>); })}</div>)}
    </div>
  );
}
