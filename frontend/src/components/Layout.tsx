import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Languages, Send, ShieldAlert } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { isAdmin, useAuth } from "../lib/auth";
import { SUPPORT } from "../lib/config";

export const routes = [
  ["/", "nav_home"], ["/signals", "nav_signals"], ["/results", "nav_results"], ["/market", "nav_market"],
  ["/education", "nav_edu"], ["/tools", "nav_tools"], ["/gallery", "nav_gallery"], ["/vip", "nav_vip"], ["/broker", "nav_broker"],
] as const;

export default function Layout() {
  const { t, toggle, lang } = useI18n();
  const { user, setToken } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const link = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 text-sm transition-colors ${isActive ? "text-gold2" : "text-mute hover:text-ink"}`;
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-gold text-gold2 text-sm font-en">GA</span>
            <span>{t.brand}</span>
          </Link>
          <nav className="hidden lg:flex" aria-label="main">
            {routes.map(([to, k]) => <NavLink key={to} to={to} end={to === "/"} className={link}>{t[k]}</NavLink>)}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="btn btn-line !px-3 !py-2" aria-label="language"><Languages size={16} />{t.lang}</button>
            {user ? (<>{isAdmin(user) && <Link to="/admin" className="btn btn-gold hidden sm:inline-flex !py-2">{lang === "ar" ? "لوحة التحكم" : "Admin"}</Link>}<button onClick={() => setToken(null)} className="btn btn-line hidden sm:inline-flex !py-2">{lang === "ar" ? "خروج" : "Log out"}</button></>) : <Link to="/login" className="btn btn-gold hidden sm:inline-flex !py-2">{t.login}</Link>}
            <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
          </div>
        </div>
        {open && (
          <nav className="lg:hidden border-t border-white/10 bg-bg2 px-4 py-2 grid" aria-label="mobile">
            {routes.map(([to, k]) => <NavLink key={to} to={to} end={to === "/"} className={link} onClick={() => setOpen(false)}>{t[k]}</NavLink>)}
            <Link to="/login" className="px-3 py-2 text-sm text-gold2" onClick={() => setOpen(false)}>{t.login}</Link>
          </nav>
        )}
      </header>
      <AnimatePresence mode="wait">
        <motion.main key={loc.pathname} className="flex-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <footer className="border-t border-white/10 bg-bg2">
        <div className="mx-auto max-w-7xl px-4 py-8 grid gap-4 text-xs leading-6 text-mute">
          <p className="flex gap-2"><ShieldAlert size={16} className="shrink-0 text-gold" /><span><b className="text-ink">{t.risk_title}: </b>{t.risk}</span></p>
          <p>{t.affiliate}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a className="btn btn-line !py-2" href={`https://t.me/${SUPPORT}`} target="_blank" rel="noreferrer"><Send size={14} />{t.support} @{SUPPORT}</a>
            <span>© {new Date().getFullYear()} GA Trading. {t.rights}.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
