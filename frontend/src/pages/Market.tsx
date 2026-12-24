import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { Notice, Skeleton } from "../components/ui";

type Q = { symbol: string; price?: number; change_pct?: number; provider_time?: string; error?: boolean };
type C = { t: string; o: number; h: number; l: number; c: number };
const SYMS = ["XAUUSD", "EURUSD", "GBPUSD", "USDJPY", "GBPJPY"]; const TFS = ["5min", "15min", "1h", "4h", "1day"];

function Candles({ data }: { data: C[] }) {
  const W = 800, H = 320, pad = 8; const hi = Math.max(...data.map((d) => d.h)), lo = Math.min(...data.map((d) => d.l));
  const y = (v: number) => pad + ((hi - v) / (hi - lo || 1)) * (H - pad * 2); const step = W / data.length;
  return <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="candlestick chart" style={{ direction: "ltr" }}>
    {data.map((d, i) => { const up = d.c >= d.o, col = up ? "#16C784" : "#EA3943", x = i * step + step / 2; return (
      <g key={i} stroke={col} fill={col}><line x1={x} x2={x} y1={y(d.h)} y2={y(d.l)} /><rect x={x - step * 0.3} width={step * 0.6} y={y(Math.max(d.o, d.c))} height={Math.max(Math.abs(y(d.o) - y(d.c)), 1)} /></g>); })}
    <text x={W - 4} y={14} textAnchor="end" fill="#A0A5B0" fontSize="12">{hi}</text><text x={W - 4} y={H - 4} textAnchor="end" fill="#A0A5B0" fontSize="12">{lo}</text></svg>;
}

export default function Market() {
  const { lang } = useI18n(); const ar = lang === "ar"; const x = (a: string, e: string) => (ar ? a : e);
  const [sym, setSym] = useState("XAUUSD"); const [tf, setTf] = useState("1h");
  const qs = useQuery({ queryKey: ["quotes"], queryFn: () => api<{ configured: boolean; provider: string; quotes: Q[]; updated_at: string | null }>("/market/quotes"), refetchInterval: 60000 });
  const ch = useQuery({ queryKey: ["candles", sym, tf], queryFn: () => api<{ configured: boolean; provider: string; candles: C[]; error?: string }>(`/market/candles?symbol=${sym}&interval=${tf}`), refetchInterval: 60000 });
  const off = qs.data && !qs.data.configured;
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold">{x("السوق الحي", "Live market")}</h1>
      {qs.isLoading ? <div className="mt-6"><Skeleton /></div> : qs.isError ? <div className="mt-6"><Notice tone="bad" title={x("تعذّر الاتصال بالخادم", "Could not reach the server")} body={x("تعذّر الاتصال بخادم البيانات حالياً. حاول مرة أخرى بعد لحظات.", "Could not connect to the API server right now. Please try again shortly.")} /></div>
        : off ? <div className="mt-6"><Notice title={x("بيانات السوق غير متاحة", "Market data unavailable")} body={x("لم يتم إعداد مزوّد البيانات. أضف MARKET_DATA_API_KEY (Twelve Data) في ملف .env بالخادم وأعد تشغيله. لن نعرض أي أسعار تقديرية.", "No data provider is configured. Set MARKET_DATA_API_KEY (Twelve Data) in the server .env and restart. We never show estimated prices.")} /></div>
        : <>
          <p className="mt-2 text-xs text-mute">{x("المصدر", "Source")}: {qs.data!.provider} · {x("آخر تحديث", "Last update")}: <time dir="ltr">{qs.data!.updated_at && new Date(qs.data!.updated_at).toLocaleTimeString()}</time></p>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">{qs.data!.quotes.map((q) => (
            <button key={q.symbol} onClick={() => setSym(q.symbol)} aria-pressed={sym === q.symbol} className={`card !p-4 text-start ${sym === q.symbol ? "!border-gold" : ""}`}>
              <b className="font-num text-sm" dir="ltr">{q.symbol}</b>
              {q.error ? <p className="mt-2 text-xs text-bad">{x("غير متاح", "Unavailable")}</p> : <><div className="mt-1 font-num text-lg" dir="ltr">{q.price}</div>
                <div className={`font-num text-xs ${q.change_pct! >= 0 ? "text-ok" : "text-bad"}`} dir="ltr">{q.change_pct! > 0 ? "+" : ""}{q.change_pct!.toFixed(2)}%</div></>}</button>))}</div>
          <div className="card mt-6">
            <div className="mb-3 flex flex-wrap items-center gap-2"><b className="font-num" dir="ltr">{sym}</b>{TFS.map((t) => <button key={t} onClick={() => setTf(t)} aria-pressed={tf === t} className={`btn !px-3 !py-1 text-xs ${tf === t ? "btn-gold" : "btn-line"}`}>{t}</button>)}</div>
            {ch.isLoading ? <Skeleton /> : ch.data?.candles.length ? <Candles data={ch.data.candles} /> : <Notice title={x("الشموع غير متاحة حاليًا", "Candles unavailable right now")} body={x("قد يكون السبب حد الاستخدام عند المزوّد. حاول بعد دقيقة.", "This may be the provider's rate limit. Try again in a minute.")} />}
          </div></>}
      <p className="mt-6 text-xs text-mute">{x("الأسعار لأغراض المعلومات فقط وقد تتأخر أو تختلف عن أسعار وسيطك.", "Prices are for information only and may be delayed or differ from your broker's prices.")}</p>
    </div>
  );
}
