import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, del, MediaItem, sendForm } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { CATS } from "./Gallery";
import { Notice } from "../components/ui";

const input = "mt-1 w-full rounded-lg border border-white/20 bg-bg2 px-3 py-2 text-ink";
export default function MediaAdmin() {
  const { lang } = useI18n(); const i = lang === "ar" ? 0 : 1; const x = (a: string, e: string) => (i === 0 ? a : e); const qc = useQueryClient();
  const [f, setF] = useState({ title: "", description: "", category: "screenshot", related: "", video: "" }); const [file, setFile] = useState<File | null>(null);
  const list = useQuery({ queryKey: ["media", ""], queryFn: () => api<MediaItem[]>("/media") });
  const up = useMutation({
    mutationFn: () => { const d = new FormData(); d.set("title", f.title); d.set("description", f.description); d.set("category", f.category);
      if (f.related) d.set("related_signal_id", f.related); if (f.category === "video") d.set("video_url", f.video); else if (file) d.set("file", file); return sendForm("/media", d); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["media"] }); setF({ ...f, title: "", description: "", related: "", video: "" }); setFile(null); },
  });
  const rm = useMutation({ mutationFn: (id: number) => del(`/media/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ["media"] }) });
  const submit = (e: FormEvent) => { e.preventDefault(); up.mutate(); };
  return (
    <section className="grid gap-6 lg:col-span-2 lg:grid-cols-2">
      <div><h2 className="mb-4 text-xl font-bold">{x("رفع إلى المعرض", "Upload to gallery")}</h2>
        <form onSubmit={submit} className="card grid gap-4">
          <label className="text-xs text-mute">{x("العنوان", "Title")}<input required minLength={2} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={input} /></label>
          <label className="text-xs text-mute">{x("الوصف", "Description")}<textarea rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className={input} /></label>
          <div className="grid grid-cols-2 gap-4">
            <label className="text-xs text-mute">{x("التصنيف", "Category")}<select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className={input}>{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v[i]}</option>)}</select></label>
            <label className="text-xs text-mute">{x("رقم الصفقة (اختياري)", "Related trade ID (optional)")}<input type="number" min={1} value={f.related} onChange={(e) => setF({ ...f, related: e.target.value })} className={input} dir="ltr" /></label></div>
          {f.category === "video" ? <label className="text-xs text-mute">{x("رابط الفيديو (https)", "Video link (https)")}<input required type="url" value={f.video} onChange={(e) => setF({ ...f, video: e.target.value })} className={input} dir="ltr" /></label>
            : <label className="text-xs text-mute">{x("الصورة (PNG أو JPG أو WebP، حتى 5MB)", "Image (PNG, JPG or WebP, up to 5MB)")}<input required type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className={input} /></label>}
          {up.isError && <Notice tone="bad" title={x("تعذّر الرفع", "Upload failed")} body={(up.error as Error).message} />}
          {up.isSuccess && <p role="status" className="text-sm text-ok">{x("تم الرفع", "Uploaded")}</p>}
          <button className="btn btn-gold" disabled={up.isPending}>{up.isPending ? "..." : x("رفع", "Upload")}</button>
          <p className="text-xs text-mute">{x("ارفع صور النتائج الحقيقية فقط. الخادم يتحقق من نوع الملف الفعلي.", "Upload authentic result images only. The server checks the real file type.")}</p>
        </form></div>
      <div><h2 className="mb-4 text-xl font-bold">{x("الوسائط المرفوعة", "Uploaded media")}</h2>
        <ul className="grid gap-2">{(list.data ?? []).map((m) => <li key={m.id} className="card !p-3 flex items-center justify-between gap-3"><span className="truncate text-sm">{m.title}</span>
          <button className="text-xs text-bad underline" onClick={() => confirm(x("حذف هذا العنصر؟", "Delete this item?")) && rm.mutate(m.id)}>{x("حذف", "Delete")}</button></li>)}</ul></div>
    </section>
  );
}
