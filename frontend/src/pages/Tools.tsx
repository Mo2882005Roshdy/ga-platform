import { ReactNode, useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";
import { compound, floorLots, fmt, getInst, INSTRUMENTS, lotsForRisk, pipsBetween, pipValuePerLot, rr } from "../lib/calc";
import { Notice } from "../components/ui";

const inp = "mt-1 w-full rounded-lg border border-white/20 bg-bg2 px-3 py-2 text-ink font-num";
const N = (v: string) => (v === "" ? NaN : Number(v));
function F({ label, v, set, step = "any" }: { label: string; v: string; set: (s: string) => void; step?: string }) {
  return <label className="text-xs text-mute">{label}<input type="number" step={step} value={v} onChange={(e) => set(e.target.value)} className={inp} dir="ltr" /></label>;
}
function Sel({ label, v, set, opts }: { label: string; v: string; set: (s: string) => void; opts: string[] }) {
  return <label className="text-xs text-mute">{label}<select value={v} onChange={(e) => set(e.target.value)} className={inp}>{opts.map((o) => <option key={o}>{o}</option>)}</select></label>;
}
const Out = ({ k, v, big }: { k: string; v: string; big?: boolean }) => <div className="flex justify-between border-b border-white/5 py-2"><span className="text-sm text-mute">{k}</span><b className={`font-num ${big ? "text-xl text-gold2" : ""}`} dir="ltr">{v}</b></div>;
const Box = ({ children, note }: { children: ReactNode; note: string }) => <div className="grid gap-6 lg:grid-cols-[1fr_1fr]"><div className="card grid grid-cols-2 gap-4 content-start">{children}</div><div className="grid content-start gap-3">{note && <p className="text-xs leading-6 text-mute">{note}</p>}</div></div>;

export default function Tools() {
  const { lang } = useI18n(); const ar = lang === "ar"; const x = (a: string, e: string) => (ar ? a : e);
  const tabs = [x("حجم اللوت", "Lot size"), x("قيمة النقطة", "Pip value"), x("إدارة المخاطر", "Risk"), x("العائد/المخاطرة", "Risk/Reward"), x("حجم المركز", "Position size"), x("النمو المركّب", "Compound growth"), x("دفتر التداول", "Journal")];
  const [tab, setTab] = useState(0);
  const [sym, setSym] = useState("XAUUSD"); const [usdjpy, setUsdjpy] = useState("");
  const [bal, setBal] = useState("1000"); const [riskPct, setRiskPct] = useState("1"); const [riskUsd, setRiskUsd] = useState("10"); const [slPips, setSlPips] = useState("50");
  const [entry, setEntry] = useState(""); const [sl, setSl] = useState(""); const [tp, setTp] = useState(""); const [side, setSide] = useState("BUY");
  const [lots, setLots] = useState("0.10"); const [lev, setLev] = useState("100");
  const [start, setStart] = useState("1000"); const [mp, setMp] = useState("5"); const [months, setMonths] = useState("12"); const [dep, setDep] = useState("0");
  const i = getInst(sym); const jpy = i.quote === "JPY";
  const pv = pipValuePerLot(i, N(usdjpy));
  const fx = <>{<Sel label={x("الأداة", "Instrument")} v={sym} set={setSym} opts={INSTRUMENTS.map((o) => o.symbol)} />}
    {jpy && <F label={x("سعر USDJPY الحالي", "Current USDJPY rate")} v={usdjpy} set={setUsdjpy} />}</>;
  const assume = x(`الافتراضات: حجم النقطة ${i.pip} وحجم العقد ${i.contract} لكل لوت قياسي${i.symbol === "XAUUSD" ? " (نقطة الذهب تختلف بين الوسطاء، راجع وسيطك)" : ""}. ${jpy ? "العملة المقابلة ين، لذا تحتاج سعر USDJPY الحالي للتحويل بالدولار. لا نجلب أسعارًا تلقائيًا." : ""} الأرقام تقديرية ولا تشمل السبريد أو العمولة أو الانزلاق.`,
    `Assumptions: pip size ${i.pip}, contract size ${i.contract} per standard lot${i.symbol === "XAUUSD" ? " (gold pip definitions vary by broker; check yours)" : ""}. ${jpy ? "The quote currency is JPY, so enter the current USDJPY rate for USD conversion. We do not fetch prices automatically." : ""} Figures are estimates and exclude spread, commission and slippage.`);
  const riskAmt = N(bal) * N(riskPct) / 100; const slp = pipsBetween(i, N(entry), N(sl));
  const lotsR = lotsForRisk(riskAmt, slp, pv);
  const r = rr(side as "BUY", N(entry), N(sl), N(tp));
  const rows = compound(N(start), N(mp), Math.min(Math.max(N(months) || 0, 0), 600), N(dep) || 0);
  const last = rows[rows.length - 1]; const deposits = N(start) + (N(dep) || 0) * rows.length;
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold">{x("أدوات التداول", "Trading tools")}</h1>
      <p className="mt-2 text-mute">{x("حاسبات تعليمية. ليست نصيحة استثمارية.", "Educational calculators. Not investment advice.")}</p>
      <div role="tablist" className="my-6 flex flex-wrap gap-2">{tabs.map((t, k) => <button key={t} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`btn !py-2 ${tab === k ? "btn-gold" : "btn-line"}`}>{t}</button>)}</div>

      {tab === 0 && <Box note={assume}>{fx}<F label={x("المبلغ المعرّض للخسارة ($)", "Risk amount ($)")} v={riskUsd} set={setRiskUsd} /><F label={x("وقف الخسارة (نقطة)", "Stop loss (pips)")} v={slPips} set={setSlPips} />
        <div className="col-span-2"><Out big k={x("حجم اللوت", "Lot size")} v={fmt(floorLots(lotsForRisk(N(riskUsd), N(slPips), pv)))} /></div></Box>}

      {tab === 1 && <Box note={assume}>{fx}<F label={x("عدد اللوت", "Lots")} v={lots} set={setLots} />
        <div className="col-span-2"><Out big k={x("قيمة النقطة ($)", "Pip value ($)")} v={fmt(pv * N(lots), 4)} /><Out k={x("لكل لوت قياسي ($)", "Per standard lot ($)")} v={fmt(pv, 4)} /></div></Box>}

      {tab === 2 && <Box note={assume}>{fx}<F label={x("رصيد الحساب ($)", "Account balance ($)")} v={bal} set={setBal} /><F label={x("نسبة المخاطرة (%)", "Risk (%)")} v={riskPct} set={setRiskPct} />
        <F label={x("سعر الدخول", "Entry price")} v={entry} set={setEntry} /><F label={x("وقف الخسارة", "Stop loss")} v={sl} set={setSl} />
        <div className="col-span-2"><Out big k={x("الحجم المقترح (لوت)", "Suggested size (lots)")} v={fmt(floorLots(lotsR))} /><Out k={x("المبلغ المعرّض للخسارة ($)", "Amount at risk ($)")} v={fmt(riskAmt)} /><Out k={x("المسافة إلى الوقف (نقطة)", "Distance to stop (pips)")} v={fmt(slp, 1)} /></div></Box>}

      {tab === 3 && <Box note={x("نسبة التعادل = نسبة الصفقات الرابحة اللازمة لتعادل الربح والخسارة قبل التكاليف.", "Break-even win rate = share of winning trades needed to offset losses, before costs.")}>
        <Sel label={x("الاتجاه", "Side")} v={side} set={setSide} opts={["BUY", "SELL"]} /><span />
        <F label={x("سعر الدخول", "Entry price")} v={entry} set={setEntry} /><F label={x("وقف الخسارة", "Stop loss")} v={sl} set={setSl} /><F label={x("الهدف", "Take profit")} v={tp} set={setTp} />
        <div className="col-span-2">{r ? <><Out big k={x("العائد/المخاطرة", "Risk/Reward")} v={`1:${fmt(r.ratio)}`} /><Out k={x("نسبة التعادل", "Break-even win rate")} v={`${fmt(r.breakEvenWinRate, 1)}%`} /></> : <Notice title={x("مستويات غير متناسقة", "Inconsistent levels")} body={x("تأكد أن الوقف والهدف في الجهتين الصحيحتين للاتجاه.", "Check that stop and target are on the correct sides for the direction.")} />}</div></Box>}

      {tab === 4 && <Box note={assume}>{fx}<F label={x("عدد اللوت", "Lots")} v={lots} set={setLots} /><F label={x("سعر الدخول", "Entry price")} v={entry} set={setEntry} /><F label={x("الرافعة (1:X)", "Leverage (1:X)")} v={lev} set={setLev} />
        <div className="col-span-2"><Out big k={x("حجم المركز (وحدات)", "Position size (units)")} v={fmt(N(lots) * i.contract, 0)} /><Out k={x("القيمة الاسمية (عملة مقابلة)", "Notional (quote ccy)")} v={fmt(N(lots) * i.contract * N(entry))} />
          {!jpy && i.quote === "USD" && <Out k={x("الهامش التقريبي ($)", "Approx. margin ($)")} v={fmt(N(lots) * i.contract * N(entry) / N(lev))} />}</div></Box>}

      {tab === 5 && <Box note={x("محاكاة افتراضية لتوضيح أثر الفائدة المركّبة. لا تمثل نتائج حقيقية أو متوقعة، والتداول لا يحقق عائدًا ثابتًا.", "Hypothetical simulation to show compounding. Not real or expected results; trading does not produce a fixed return.")}>
        <F label={x("الرصيد الابتدائي ($)", "Starting balance ($)")} v={start} set={setStart} /><F label={x("العائد الشهري الافتراضي (%)", "Hypothetical monthly return (%)")} v={mp} set={setMp} />
        <F label={x("عدد الأشهر", "Months")} v={months} set={setMonths} step="1" /><F label={x("إيداع شهري ($)", "Monthly deposit ($)")} v={dep} set={setDep} />
        <div className="col-span-2">{last && <><Out big k={x("الرصيد النهائي (افتراضي)", "Final balance (hypothetical)")} v={`$${fmt(last.balance)}`} /><Out k={x("إجمالي الإيداعات", "Total deposited")} v={`$${fmt(deposits)}`} /><Out k={x("الفرق", "Difference")} v={`$${fmt(last.balance - deposits)}`} /></>}</div></Box>}

      {tab === 6 && <Journal x={x} />}
    </div>
  );
}

type Entry = { id: number; date: string; symbol: string; side: string; pips: number; note: string };
function Journal({ x }: { x: (a: string, e: string) => string }) {
  const [list, setList] = useState<Entry[]>(() => { try { return JSON.parse(localStorage.getItem("journal") || "[]"); } catch { return []; } });
  const [f, setF] = useState({ date: new Date().toISOString().slice(0, 10), symbol: "XAUUSD", side: "BUY", pips: "", note: "" });
  useEffect(() => { try { localStorage.setItem("journal", JSON.stringify(list)); } catch { /* storage unavailable */ } }, [list]);
  const net = list.reduce((a, e) => a + e.pips, 0);
  const add = () => { if (f.pips === "" || isNaN(Number(f.pips))) return; setList([{ id: Date.now(), ...f, pips: Number(f.pips) }, ...list]); setF({ ...f, pips: "", note: "" }); };
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <div className="card grid grid-cols-2 gap-4 content-start">
        <label className="text-xs text-mute">{x("التاريخ", "Date")}<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} className={inp} /></label>
        <Sel label={x("الأداة", "Instrument")} v={f.symbol} set={(s) => setF({ ...f, symbol: s })} opts={INSTRUMENTS.map((o) => o.symbol)} />
        <Sel label={x("الاتجاه", "Side")} v={f.side} set={(s) => setF({ ...f, side: s })} opts={["BUY", "SELL"]} />
        <F label={x("النتيجة (نقطة)", "Result (pips)")} v={f.pips} set={(s) => setF({ ...f, pips: s })} />
        <label className="col-span-2 text-xs text-mute">{x("ملاحظات", "Notes")}<textarea value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} rows={3} className={inp} /></label>
        <button onClick={add} className="btn btn-gold col-span-2">{x("إضافة صفقة", "Add trade")}</button>
        <p className="col-span-2 text-xs text-mute">{x("الدفتر محفوظ في متصفحك فقط حاليًا، وسيُربط بحسابك لاحقًا.", "The journal is stored in this browser only for now and will sync to your account later.")}</p>
      </div>
      <div>
        <Out big k={x("الصافي (نقطة)", "Net (pips)")} v={`${net > 0 ? "+" : ""}${fmt(net, 1)}`} />
        {list.length === 0 ? <div className="mt-4"><Notice title={x("لا توجد صفقات بعد", "No trades yet")} body={x("سجّل أول صفقة لتبدأ بتتبع أدائك.", "Log your first trade to start tracking.")} /></div> :
          <ul className="mt-4 grid gap-2">{list.map((e) => (
            <li key={e.id} className="card !p-3 flex items-start justify-between gap-3"><div><b className="font-num" dir="ltr">{e.symbol} {e.side}</b> <span className="text-xs text-mute font-num" dir="ltr">{e.date}</span>{e.note && <p className="mt-1 text-sm text-mute">{e.note}</p>}</div>
              <div className="flex items-center gap-3"><b className={`font-num ${e.pips >= 0 ? "text-ok" : "text-bad"}`} dir="ltr">{e.pips > 0 ? "+" : ""}{e.pips}</b>
                <button onClick={() => setList(list.filter((z) => z.id !== e.id))} className="text-xs text-mute underline" aria-label={x("حذف", "Delete")}>{x("حذف", "Delete")}</button></div></li>))}</ul>}
      </div>
    </div>
  );
}
