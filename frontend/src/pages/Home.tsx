import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Send, BarChart3, GraduationCap, Calculator, LineChart, Check, Database } from "lucide-react";
import { useI18n } from "../lib/i18n";
import HomeExtra from "./HomeExtra";
import { TELEGRAM } from "../lib/config";

const icons = [LineChart, BarChart3, GraduationCap, Calculator];

function Candles() {
  // decorative motif only: not market data
  const bars = [[40,70,30,60],[55,85,45,50],[48,60,35,58],[62,95,55,88],[75,100,60,70],[68,80,50,78],[85,115,70,108]];
  return (
    <svg viewBox="0 0 280 140" className="w-full" aria-hidden="true">
      {bars.map(([o, h, l, c], i) => {
        const x = 20 + i * 36, up = c >= o;
        return <g key={i} stroke={up ? "#16C784" : "#EA3943"} fill={up ? "#16C784" : "#EA3943"} opacity={0.85}>
          <line x1={x} x2={x} y1={140 - h} y2={140 - l} strokeWidth="2" />
          <rect x={x - 8} width="16" y={140 - Math.max(o, c)} height={Math.max(Math.abs(c - o), 3)} rx="2" />
        </g>;
      })}
    </svg>
  );
}

export default function Home() {
  const { t } = useI18n();
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: "radial-gradient(60% 50% at 80% 0%, rgba(212,175,55,.18), transparent)" }} />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-[1.3fr_1fr] lg:py-24">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-3xl font-bold leading-[1.45] sm:text-5xl sm:leading-[1.4]" style={{ backgroundImage: "var(--gold-gradient)", WebkitBackgroundClip: "text", color: "transparent" }}>{t.h1}</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-mute">{t.sub}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#services" className="btn btn-gold">{t.cta1}</a>
              <a href={TELEGRAM} target="_blank" rel="noreferrer" className="btn btn-line"><Send size={16} />{t.cta2}</a>
              <Link to="/results" className="btn btn-line">{t.cta3}</Link>
            </div>
          </motion.div>
          <div className="card">
            <div className="mb-3 flex items-center justify-between text-sm"><b>{t.market_title}</b><Database size={16} className="text-mute" /></div>
            <Candles />
            <div role="status" className="mt-4 rounded-lg border border-gold/30 bg-gold/5 p-3 text-xs leading-6 text-mute">
              <b className="block text-gold2">{t.market_off}</b>{t.market_off_d}
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="mb-8 text-2xl font-bold">{t.services_title}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.services.map(([title, d], i) => { const I = icons[i]; return (
            <div key={title} className="card"><I className="mb-4 text-gold" /><h3 className="mb-2 font-bold">{title}</h3><p className="text-sm leading-7 text-mute">{d}</p></div>
          ); })}
        </div>
      </section>

      <section className="border-t border-white/10 bg-bg2/50">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <h2 className="mb-8 text-2xl font-bold">{t.why_title}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {t.why.map((w) => <li key={w} className="flex items-start gap-3 text-sm leading-7"><Check size={18} className="mt-1 shrink-0 text-gold" />{w}</li>)}
          </ul>
        </div>
      </section>
      <HomeExtra />
    </>
  );
}
