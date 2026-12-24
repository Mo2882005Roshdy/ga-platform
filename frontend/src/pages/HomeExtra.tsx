import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { api, Signal, Stats } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { SUPPORT } from "../lib/config";
import { Badge, Notice, Skeleton } from "../components/ui";

export default function HomeExtra() {
  const { lang } = useI18n(); const ar = lang === "ar"; const x = (a: string, e: string) => (ar ? a : e);
  const sig = useQuery({ queryKey: ["signals", ""], queryFn: () => api<Signal[]>("/signals") });
  const perf = useQuery({ queryKey: ["perf", "account_type=live"], queryFn: () => api<{ stats: Stats }>("/performance?account_type=live") });
  const faq = ar ? [["هل النتائج مضمونة؟", "لا. التداول ينطوي على مخاطر عالية والنتائج السابقة لا تضمن نتائج مستقبلية."], ["هل أحتاج الإيداع لدى وسيط للاشتراك؟", "لا. التسجيل والإيداع منفصلان عن الاشتراك المدفوع."], ["من أين تأتي أرقام الأداء؟", "من صفقات مسجّلة في قاعدة البيانات، مع تمييز نوع الحساب."], ["كيف أتواصل مع الدعم؟", `عبر Telegram على @${SUPPORT}.`]]
    : [["Are results guaranteed?", "No. Trading carries a high level of risk and past results do not guarantee future performance."], ["Do I need to deposit with a broker to subscribe?", "No. Registration and depositing are separate from the paid subscription."], ["Where do performance numbers come from?", "From trades recorded in the database, with the account type shown."], ["How do I contact support?", `Via Telegram at @${SUPPORT}.`]];
  const s = perf.data?.stats; const latest = (sig.data ?? []).slice(0, 3);
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-6 flex items-center justify-between"><h2 className="text-2xl font-bold">{x("أحدث التوصيات", "Latest signals")}</h2><Link to="/signals" className="text-sm text-gold2 underline">{x("عرض الكل", "View all")}</Link></div>
        {sig.isLoading ? <Skeleton /> : latest.length === 0 ? <Notice title={x("لا توجد توصيات منشورة بعد", "No signals published yet")} body="" /> :
          <div className="grid gap-4 md:grid-cols-3">{latest.map((g) => (<article key={g.id} className="card"><div className="flex items-center gap-2"><b className="font-num" dir="ltr">{g.symbol}</b><Badge tone={g.side === "BUY" ? "ok" : "bad"}>{g.side}</Badge><Badge>{g.status}</Badge></div>
            <p className="mt-3 font-num text-sm text-mute" dir="ltr">@ {g.entry} · SL {g.sl} · TP1 {g.tp1}</p></article>))}</div>}
      </section>
      <section className="border-y border-white/10 bg-bg2/50"><div className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="mb-2 text-2xl font-bold">{x("ملخص الأداء (حساب حقيقي)", "Performance snapshot (live account)")}</h2><p className="mb-6 text-xs text-mute">{x("محسوب من الصفقات المسجّلة فقط. النتائج السابقة لا تضمن نتائج مستقبلية.", "Calculated from recorded trades only. Past results do not guarantee future performance.")}</p>
        {perf.isLoading ? <Skeleton /> : !s || s.closed_trades === 0 ? <Notice title={x("لا توجد صفقات مغلقة بعد", "No closed trades yet")} body={x("ستظهر الإحصائيات هنا عند تسجيل صفقات حقيقية.", "Stats appear here once live trades are recorded.")} /> :
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">{([[x("صفقات مغلقة", "Closed trades"), s.closed_trades], [x("نسبة الربح", "Win rate"), `${s.win_rate}%`], [x("الصافي بالنقاط", "Net pips"), s.net_pips], ["Profit Factor", s.profit_factor ?? x("غير متاح", "n/a")]] as const).map(([k, v]) => (
            <div key={k} className="card !p-4"><dt className="text-xs text-mute">{k}</dt><dd className="mt-1 font-num text-xl font-bold" dir="ltr">{v}</dd></div>))}</dl>}
        <Link to="/results" className="btn btn-line mt-6">{x("كل النتائج", "All results")}</Link>
      </div></section>
      <section className="mx-auto max-w-4xl px-4 py-16"><h2 className="mb-6 text-2xl font-bold">{x("أسئلة شائعة", "FAQ")}</h2>
        <div className="grid gap-2">{faq.map(([q, a]) => <details key={q} className="card !p-4"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2 text-sm leading-7 text-mute">{a}</p></details>)}</div></section>
      <section className="border-t border-white/10 bg-bg2/50"><div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-12">
        <div><h2 className="text-xl font-bold">{x("تواصل معنا", "Contact us")}</h2><p className="text-sm text-mute">{x("للاستفسار عن العضوية أو طرق التمويل.", "For membership or funding questions.")}</p></div>
        <a className="btn btn-gold" href={`https://t.me/${SUPPORT}`} target="_blank" rel="noreferrer"><Send size={16} />@{SUPPORT}</a></div></section>
    </>
  );
}
