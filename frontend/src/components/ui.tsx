import { ReactNode } from "react";
export function Badge({ children, tone = "mute" }: { children: ReactNode; tone?: "gold" | "ok" | "bad" | "mute" }) {
  const c = { gold: "border-gold/50 text-gold2", ok: "border-ok/50 text-ok", bad: "border-bad/50 text-bad", mute: "border-white/20 text-mute" }[tone];
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${c}`}>{children}</span>;
}
export const Skeleton = () => <div className="h-24 animate-pulse rounded-xl bg-bg2" aria-busy="true" />;
export function Notice({ title, body, tone = "gold" }: { title: string; body: string; tone?: "gold" | "bad" }) {
  return <div role="status" className={`rounded-xl border p-5 text-sm leading-7 ${tone === "bad" ? "border-bad/40 bg-bad/5" : "border-gold/30 bg-gold/5"}`}><b className="block">{title}</b><span className="text-mute">{body}</span></div>;
}
