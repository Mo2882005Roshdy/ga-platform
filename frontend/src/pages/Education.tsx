import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, Lock, PlayCircle } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { ADVANCED_ENABLED, LESSONS } from "../lib/course";
import { Badge, Notice } from "../components/ui";

const T = {
  ar: { title: "كورس تعلم أساسيات الفوركس للمبتدئين", free: "مجاني", sub: "أحد عشر درسًا تبدأ من الصفر حتى إدارة المخاطر.", prog: "تقدّمك", of: "من", done: "اكتمل الكورس", doneB: "أنهيت كل الدروس. راجع إدارة المخاطر واستخدم دفتر التداول قبل أي خطوة عملية.", mark: "تم إكمال الدرس", unmark: "إلغاء الإكمال", noVid: "الفيديو غير متاح بعد", noVidB: "لم يُرفع فيديو لهذا الدرس حتى الآن.", files: "ملفات للتحميل", noFiles: "لا توجد ملفات متاحة حاليًا.", tools: "افتح الحاسبات", adv: "كورس الفوركس المتقدم", advB: "سيتم تفعيله لاحقًا.", edu: "المحتوى تعليمي وليس نصيحة استثمارية، والتداول ينطوي على مخاطر عالية.", saved: "التقدم محفوظ في هذا المتصفح حاليًا وسيرتبط بحسابك لاحقًا." },
  en: { title: "Forex basics for beginners", free: "Free", sub: "Eleven lessons from zero to risk management.", prog: "Your progress", of: "of", done: "Course completed", doneB: "You finished every lesson. Review risk management and use the journal before taking any practical step.", mark: "Mark lesson complete", unmark: "Mark as not complete", noVid: "Video not available yet", noVidB: "No video has been uploaded for this lesson so far.", files: "Downloads", noFiles: "No files available right now.", tools: "Open the calculators", adv: "Advanced Forex course", advB: "Will be activated later.", edu: "Content is educational, not investment advice, and trading carries a high level of risk.", saved: "Progress is saved in this browser for now and will sync to your account later." },
};

export default function Education() {
  const { lang } = useI18n(); const l = T[lang];
  const [cur, setCur] = useState(LESSONS[0].id);
  const [done, setDone] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("progress") || "[]"); } catch { return []; } });
  useEffect(() => { try { localStorage.setItem("progress", JSON.stringify(done)); } catch { /* storage unavailable */ } }, [done]);
  const lesson = LESSONS.find((x) => x.id === cur)!; const [title, desc] = lesson[lang];
  const pct = Math.round((done.length / LESSONS.length) * 100); const isDone = done.includes(cur);
  const toggle = () => setDone(isDone ? done.filter((d) => d !== cur) : [...done, cur]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-center gap-3"><h1 className="text-3xl font-bold">{l.title}</h1><Badge tone="ok">{l.free}</Badge></div>
      <p className="mt-2 text-mute">{l.sub}</p>
      <div className="mt-6"><div className="mb-1 flex justify-between text-xs text-mute"><span>{l.prog}: {done.length} {l.of} {LESSONS.length}</span><span className="font-num" dir="ltr">{pct}%</span></div>
        <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-bg2"><div className="h-full transition-all" style={{ width: `${pct}%`, background: "var(--gold-gradient)" }} /></div></div>
      {pct === 100 && <div className="mt-4"><Notice title={l.done} body={l.doneB} /></div>}
      <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <nav aria-label="lessons"><ol className="grid gap-1">{LESSONS.map((x, i) => (
          <li key={x.id}><button onClick={() => setCur(x.id)} aria-current={cur === x.id} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-start text-sm transition-colors ${cur === x.id ? "bg-gold/10 text-gold2" : "text-mute hover:bg-bg2"}`}>
            {done.includes(x.id) ? <CheckCircle2 size={18} className="shrink-0 text-ok" /> : <Circle size={18} className="shrink-0" />}<span className="font-num text-xs" dir="ltr">{i + 1}</span>{x[lang][0]}</button></li>))}</ol></nav>
        <article className="card">
          {lesson.videoUrl ? <div className="aspect-video overflow-hidden rounded-lg"><iframe src={lesson.videoUrl} title={title} className="h-full w-full" allowFullScreen /></div>
            : <div className="grid aspect-video place-items-center rounded-lg border border-dashed border-white/20 text-center text-sm text-mute"><div><PlayCircle className="mx-auto mb-2" /><b className="block text-ink">{l.noVid}</b>{l.noVidB}</div></div>}
          <h2 className="mt-5 text-xl font-bold">{title}</h2><p className="mt-2 max-w-prose leading-8 text-mute">{desc}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={toggle} className={`btn ${isDone ? "btn-line" : "btn-gold"}`}>{isDone ? l.unmark : l.mark}</button>
            {lesson.tool && <Link to="/tools" className="btn btn-line">{l.tools}</Link>}
          </div>
          <h3 className="mb-1 mt-8 text-sm font-bold">{l.files}</h3><p className="text-sm text-mute">{l.noFiles}</p>
        </article>
      </div>
      <p className="mt-6 text-xs text-mute">{l.saved} {l.edu}</p>
      <div className="card mt-10 flex items-center gap-4 opacity-80">{ADVANCED_ENABLED ? null : <Lock className="shrink-0 text-mute" />}<div><b>{l.adv}</b><p className="text-sm text-mute">{l.advB}</p></div></div>
    </div>
  );
}
