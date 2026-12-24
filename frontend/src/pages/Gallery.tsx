import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { api, MediaItem, mediaUrl } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { Badge, Notice, Skeleton } from "../components/ui";

export const CATS = { screenshot: ["لقطات التداول", "Trading screenshots"], weekly_report: ["تقارير أسبوعية", "Weekly reports"], monthly_report: ["تقارير شهرية", "Monthly reports"], education: ["صور تعليمية", "Educational"], platform: ["لقطات المنصة", "Platform"], video: ["فيديو", "Video"] } as const;

export default function Gallery() {
  const { lang } = useI18n(); const i = lang === "ar" ? 0 : 1; const x = (a: string, e: string) => (i === 0 ? a : e);
  const [cat, setCat] = useState(""); const [open, setOpen] = useState<number | null>(null);
  const q = useQuery({ queryKey: ["media", cat], queryFn: () => api<MediaItem[]>(`/media${cat ? `?category=${cat}` : ""}`) });
  const images = (q.data ?? []).filter((m) => m.kind === "image"); const cur = open !== null ? images[open] : null;
  useEffect(() => {
    if (open === null) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") setOpen((o) => (o! + 1) % images.length); if (e.key === "ArrowLeft") setOpen((o) => (o! - 1 + images.length) % images.length); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [open, images.length]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold">{x("المعرض", "Gallery")}</h1>
      <p className="mt-2 text-mute">{x("صور مرفوعة من الإدارة. أي صورة نتائج تُعرض كما رُفعت.", "Images uploaded by the team. Result images are shown exactly as uploaded.")}</p>
      <div role="tablist" className="my-6 flex flex-wrap gap-2">{[["", x("الكل", "All")], ...Object.entries(CATS).map(([k, v]) => [k, v[i]])].map(([k, v]) => (
        <button key={k} role="tab" aria-selected={cat === k} onClick={() => setCat(k)} className={`btn !py-2 ${cat === k ? "btn-gold" : "btn-line"}`}>{v}</button>))}</div>
      {q.isLoading ? <Skeleton /> : q.isError ? <Notice tone="bad" title={x("تعذّر تحميل المعرض", "Could not load gallery")} body="" /> : q.data!.length === 0 ? <Notice title={x("لا توجد وسائط بعد", "No media yet")} body={x("ستظهر الصور هنا عند رفعها من لوحة الأدمن.", "Images appear here once uploaded from the admin panel.")} /> :
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{q.data!.map((m) => { const idx = images.findIndex((z) => z.id === m.id); return (
          <figure key={m.id} className="card !p-3">
            {m.kind === "image" ? <button onClick={() => setOpen(idx)} className="block w-full overflow-hidden rounded-lg" aria-label={m.title}><img src={mediaUrl(m.src)} alt={m.title} loading="lazy" className="aspect-[4/3] w-full object-cover" /></button>
              : <a href={m.src} target="_blank" rel="noopener noreferrer" className="btn btn-line w-full"><ExternalLink size={16} />{x("فتح الفيديو", "Open video")}</a>}
            <figcaption className="mt-3"><b className="text-sm">{m.title}</b><div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-mute"><Badge>{CATS[m.category as keyof typeof CATS]?.[i] ?? m.category}</Badge><time dir="ltr">{new Date(m.created_at).toLocaleDateString()}</time>{m.related_signal_id && <span dir="ltr">#{m.related_signal_id}</span>}</div>
              {m.description && <p className="mt-2 text-sm leading-6 text-mute">{m.description}</p>}</figcaption></figure>); })}</div>}
      {cur && <div role="dialog" aria-modal="true" aria-label={cur.title} className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4" onClick={() => setOpen(null)}>
        <button autoFocus className="absolute end-4 top-4 rounded-full bg-bg2 p-2" onClick={() => setOpen(null)} aria-label={x("إغلاق", "Close")}><X /></button>
        {images.length > 1 && <><button className="absolute start-4 rounded-full bg-bg2 p-2" onClick={(e) => { e.stopPropagation(); setOpen((open! - 1 + images.length) % images.length); }} aria-label="prev"><ChevronLeft /></button>
          <button className="absolute end-4 rounded-full bg-bg2 p-2" onClick={(e) => { e.stopPropagation(); setOpen((open! + 1) % images.length); }} aria-label="next"><ChevronRight /></button></>}
        <div className="max-h-full max-w-5xl text-center" onClick={(e) => e.stopPropagation()}><img src={mediaUrl(cur.src)} alt={cur.title} className="max-h-[80vh] max-w-full rounded-lg" /><p className="mt-3 text-sm">{cur.title}</p>{cur.description && <p className="text-xs text-mute">{cur.description}</p>}</div></div>}
    </div>
  );
}
