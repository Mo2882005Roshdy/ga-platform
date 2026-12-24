import { ExternalLink, Send } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { BROKER, SUPPORT } from "../lib/config";

const T = {
  ar: { title: "دليل الوسيط والإيداع والسحب", disc: "إفصاح: رابط التسجيل أدناه هو رابط إحالة، وقد تحصل GA على عمولة عند تسجيلك. نحن لا نضمن سلامة الوسيط ولا نؤكد أنه موثّق بشكل مستقل، وعليك التحقق من ترخيصه وشروطه بنفسك قبل إيداع أي مبلغ.",
    reg: "سجّل عبر رابط الوسيط", sup: "الدعم على Telegram", payT: "طرق الدفع حسب المنطقة", note: "التوفّر يتغيّر حسب الوسيط والدولة، فتأكد من الدعم قبل الإيداع.",
    regions: [["مصر", "خيارات إيداع محلية"], ["دول الخليج", "تحويل بنكي، Visa، MyFatoorah"], ["لبنان", "Whish Money"], ["دول أخرى مدعومة", "USDT (حسب توفّر الوسيط)"], ["فلسطين وسوريا واليمن والعراق", "تواصل مع الدعم لمعرفة الخيارات المتاحة"]],
    stepsT: "خطوات التسجيل", steps: ["افتح رابط التسجيل من الزر أعلاه.", "أنشئ حسابك بالبيانات الصحيحة.", "أكمل التحقق من الهوية إن طلبه الوسيط.", "راجع شروط الوسيط والرسوم قبل أي إيداع."],
    depT: "دليل الإيداع", dep: ["من حسابك لدى الوسيط افتح قسم الإيداع.", "اختر طريقة الدفع المتاحة في بلدك.", "راجع المبلغ والرسوم قبل التأكيد.", "احتفظ بإيصال العملية، وتواصل مع الدعم لو تأخر الرصيد."],
    witT: "دليل السحب", wit: ["افتح قسم السحب في حسابك.", "غالبًا يُطلب السحب بنفس الطريقة المستخدمة في الإيداع، لكن تأكد من شروط الوسيط.", "أدخل المبلغ وبيانات الاستلام بدقة.", "المدة والرسوم يحددها الوسيط، فراجعها قبل الطلب."],
    guideNote: "هذه خطوات عامة للتوضيح، والشاشات والتفاصيل الفعلية تحددها منصة الوسيط.",
    faqT: "أسئلة شائعة", faq: [["هل الإيداع شرط للاشتراك المدفوع؟", "لا. التسجيل والإيداع منفصلان عن شراء الاشتراك المدفوع."], ["هل الإيداع يضمن الربح؟", "لا. التداول ينطوي على مخاطر عالية وقد تخسر رأس مالك بالكامل."], ["هل الوسيط مضمون؟", "لا نقدّم أي ضمان. تحقق من ترخيص الوسيط وشروطه بنفسك."], ["ماذا لو لم تتوفر طريقة دفع في بلدي؟", "تواصل مع الدعم لمعرفة البدائل المتاحة."]] },
  en: { title: "Broker, deposit & withdrawal guide", disc: "Disclosure: the registration link below is a referral link and GA may earn a commission when you sign up. We do not guarantee the broker's safety or claim independent verification. Check its licence and terms yourself before depositing any money.",
    reg: "Register via the broker link", sup: "Telegram support", payT: "Payment methods by region", note: "Availability varies by broker and country. Confirm with support before depositing.",
    regions: [["Egypt", "Local deposit options"], ["Gulf countries", "Bank transfer, Visa, MyFatoorah"], ["Lebanon", "Whish Money"], ["Other supported countries", "USDT (subject to broker availability)"], ["Palestine, Syria, Yemen, Iraq", "Contact support for available options"]],
    stepsT: "Registration steps", steps: ["Open the registration link using the button above.", "Create your account with accurate details.", "Complete identity verification if the broker asks.", "Review the broker's terms and fees before any deposit."],
    depT: "Deposit guide", dep: ["Open the deposit section in your broker account.", "Choose a payment method available in your country.", "Check the amount and fees before confirming.", "Keep the receipt and contact support if the balance is delayed."],
    witT: "Withdrawal guide", wit: ["Open the withdrawal section in your account.", "Withdrawals are often returned via the deposit method, but confirm the broker's rules.", "Enter the amount and receiving details accurately.", "Timing and fees are set by the broker; review them before requesting."],
    guideNote: "These are general steps for orientation; the actual screens and details are defined by the broker's platform.",
    faqT: "FAQ", faq: [["Is a deposit required for a paid subscription?", "No. Registration and depositing are separate from buying a paid subscription."], ["Does depositing guarantee profit?", "No. Trading carries a high level of risk and you may lose all your capital."], ["Is the broker guaranteed?", "We give no guarantee. Check the broker's licence and terms yourself."], ["What if no payment method is available in my country?", "Contact support to learn about alternatives."]] },
};

export default function Broker() {
  const { lang } = useI18n(); const l = T[lang];
  const list = (title: string, items: string[]) => (<section className="card"><h2 className="mb-3 font-bold">{title}</h2><ol className="grid list-decimal gap-2 ps-5 text-sm leading-7 text-mute">{items.map((s) => <li key={s}>{s}</li>)}</ol></section>);
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-bold">{l.title}</h1>
      <p role="note" className="mt-4 rounded-xl border border-gold/40 bg-gold/5 p-4 text-sm leading-7">{l.disc}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={BROKER} target="_blank" rel="sponsored noopener noreferrer" className="btn btn-gold"><ExternalLink size={16} />{l.reg}</a>
        <a href={`https://t.me/${SUPPORT}`} target="_blank" rel="noreferrer" className="btn btn-line"><Send size={16} />{l.sup}</a>
      </div>
      <h2 className="mb-3 mt-12 text-2xl font-bold">{l.payT}</h2>
      <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-sm"><tbody>{l.regions.map(([a, b]) => (
        <tr key={a} className="border-b border-white/10"><th scope="row" className="py-3 pe-4 text-start font-bold">{a}</th><td className="py-3 text-mute">{b}</td></tr>))}</tbody></table></div>
      <p className="mt-2 text-xs text-mute">{l.note}</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">{list(l.stepsT, l.steps)}{list(l.depT, l.dep)}{list(l.witT, l.wit)}</div>
      <p className="mt-3 text-xs text-mute">{l.guideNote}</p>
      <h2 className="mb-3 mt-12 text-2xl font-bold">{l.faqT}</h2>
      <div className="grid gap-2">{l.faq.map(([q, a]) => (<details key={q} className="card !p-4"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2 text-sm leading-7 text-mute">{a}</p></details>))}</div>
    </div>
  );
}
