import { FormEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { send } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { SUPPORT } from "../lib/config";
import { Notice } from "../components/ui";

const T = {
  ar: { title: "العضوية VIP", sub: "اختر الخطة المناسبة، واطّلع على التفاصيل قبل التقديم.", month: "شهريًا", three: "3 أشهر", free: "العضوية المجانية",
    freeD: "متاحة وفق شروط أهلية معلنة. تواصل مع الدعم لمعرفة الشروط الحالية قبل التقديم.", feats: ["توصيات بمستويات دخول ووقف وأهداف", "تحديثات الصفقات حتى الإغلاق", "متابعة النتائج المسجّلة", "دعم عبر Telegram"],
    sep: "التسجيل مع الوسيط والإيداع منفصلان تمامًا عن شراء الاشتراك المدفوع، وليسا شرطًا للاشتراك المدفوع. الإيداع ليس وسيلة مضمونة لتحقيق ربح ولا يخلو من المخاطر.",
    risk: "التداول ينطوي على مخاطر عالية وقد تخسر رأس مالك. لا نضمن أي نتائج.", form: "طلب اشتراك", name: "الاسم الكامل", tg: "اسم المستخدم على Telegram", country: "الدولة", plan: "العضوية المختارة", contact: "وسيلة تواصل (إيميل أو رقم)",
    send: "إرسال الطلب", okT: "تم استلام طلبك", okB: `سنتواصل معك عبر Telegram. يمكنك أيضًا مراسلة @${SUPPORT}.`, errT: "تعذّر إرسال الطلب", plans: { free: "مجانية (حسب الشروط)", monthly: "شهرية $120", quarterly: "3 أشهر $300" } },
  en: { title: "VIP membership", sub: "Pick a plan and review the details before applying.", month: "per month", three: "3 months", free: "Free membership",
    freeD: "Available subject to published eligibility requirements. Ask support for the current requirements before applying.", feats: ["Signals with entry, stop and targets", "Trade updates until close", "Recorded results tracking", "Support via Telegram"],
    sep: "Broker registration and depositing are completely separate from buying a paid subscription, and are not required for it. Depositing is not a guaranteed way to profit and carries risk.",
    risk: "Trading carries a high level of risk and you may lose your capital. We do not guarantee any results.", form: "Membership application", name: "Full name", tg: "Telegram username", country: "Country", plan: "Selected membership", contact: "Contact details (email or phone)",
    send: "Send application", okT: "Application received", okB: `We will contact you on Telegram. You can also message @${SUPPORT}.`, errT: "Could not send application", plans: { free: "Free (eligibility applies)", monthly: "Monthly $120", quarterly: "3 months $300" } },
};
const input = "mt-1 w-full rounded-lg border border-white/20 bg-bg2 px-3 py-3 text-ink";

export default function Vip() {
  const { lang } = useI18n(); const l = T[lang];
  const [f, setF] = useState({ full_name: "", telegram_username: "", country: "", plan: "monthly", contact: "" });
  const m = useMutation({ mutationFn: () => send("/applications", "POST", { ...f, telegram_username: f.telegram_username.replace(/^@/, "") }) });
  const submit = (e: FormEvent) => { e.preventDefault(); m.mutate(); };
  const card = (key: "monthly" | "quarterly" | "free", head: string, price: string, sub?: string) => (
    <button type="button" onClick={() => setF({ ...f, plan: key })} aria-pressed={f.plan === key}
      className={`card text-start transition-colors ${f.plan === key ? "!border-gold" : "hover:border-white/30"}`}>
      <b>{head}</b><div className="mt-2 font-num text-3xl text-gold2" dir="ltr">{price}</div>{sub && <span className="text-xs text-mute">{sub}</span>}
    </button>);
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-bold">{l.title}</h1><p className="mt-2 text-mute">{l.sub}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {card("monthly", l.plans.monthly.split(" $")[0], "$120", l.month)}{card("quarterly", l.three, "$300", l.three)}
        <button type="button" onClick={() => setF({ ...f, plan: "free" })} aria-pressed={f.plan === "free"} className={`card text-start ${f.plan === "free" ? "!border-gold" : ""}`}><b>{l.free}</b><p className="mt-2 text-xs leading-6 text-mute">{l.freeD}</p></button>
      </div>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2">{l.feats.map((x) => <li key={x} className="flex gap-2 text-sm"><Check size={18} className="shrink-0 text-gold" />{x}</li>)}</ul>
      <div className="mt-6 grid gap-3"><Notice title="" body={l.sep} /><p className="text-xs text-mute">{l.risk}</p></div>
      <h2 className="mb-4 mt-12 text-2xl font-bold">{l.form}</h2>
      {m.isSuccess ? <Notice title={l.okT} body={l.okB} /> : (
        <form onSubmit={submit} className="card grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-mute">{l.name}<input required minLength={2} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} className={input} /></label>
          <label className="text-sm text-mute">{l.tg}<input required minLength={2} value={f.telegram_username} onChange={(e) => setF({ ...f, telegram_username: e.target.value })} className={input} dir="ltr" placeholder="@username" /></label>
          <label className="text-sm text-mute">{l.country}<input required minLength={2} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} className={input} /></label>
          <label className="text-sm text-mute">{l.plan}<select value={f.plan} onChange={(e) => setF({ ...f, plan: e.target.value })} className={input}>{Object.entries(l.plans).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="text-sm text-mute sm:col-span-2">{l.contact}<input required minLength={3} value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} className={input} dir="ltr" /></label>
          {m.isError && <div className="sm:col-span-2"><Notice tone="bad" title={l.errT} body={(m.error as Error).message} /></div>}
          <button className="btn btn-gold sm:col-span-2" disabled={m.isPending}>{m.isPending ? "..." : l.send}</button>
        </form>)}
    </div>
  );
}
