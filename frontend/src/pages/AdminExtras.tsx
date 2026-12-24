import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authed, send } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { Badge, Notice, Skeleton } from "../components/ui";

type App = { id: number; full_name: string; telegram_username: string; country: string; plan: string; contact: string; created_at: string };
export default function AdminExtras() {
  const { lang } = useI18n(); const ar = lang === "ar"; const x = (a: string, e: string) => (ar ? a : e); const qc = useQueryClient();
  const st = useQuery({ queryKey: ["admin-settings"], queryFn: () => authed<{ telegram_enabled: boolean; telegram_configured: boolean }>("/admin/settings") });
  const apps = useQuery({ queryKey: ["applications"], queryFn: () => authed<App[]>("/applications") });
  const tg = useMutation({ mutationFn: (enabled: boolean) => send("/admin/settings/telegram", "POST", { enabled }), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-settings"] }) });
  return (
    <section className="grid gap-8 lg:col-span-2">
      <div className="card">
        <h2 className="mb-2 text-xl font-bold">{x("إشعارات Telegram", "Telegram notifications")}</h2>
        {st.isLoading ? <Skeleton /> : st.data && <>
          {!st.data.telegram_configured && <Notice title={x("البوت غير مُعدّ", "Bot not configured")} body={x("أضف TELEGRAM_BOT_TOKEN وTELEGRAM_CHAT_ID في ملف .env بالخادم ثم أعد تشغيله. لن يُرسل أي شيء قبل ذلك.", "Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in the server .env and restart. Nothing is sent until then.")} />}
          <div className="mt-3 flex items-center gap-3"><Badge tone={st.data.telegram_enabled ? "ok" : "mute"}>{st.data.telegram_enabled ? x("مفعّلة", "Enabled") : x("متوقفة", "Disabled")}</Badge>
            <button className="btn btn-line !py-2" disabled={tg.isPending} onClick={() => tg.mutate(!st.data!.telegram_enabled)}>{st.data.telegram_enabled ? x("إيقاف", "Disable") : x("تفعيل", "Enable")}</button></div></>}
      </div>
      <div><h2 className="mb-3 text-xl font-bold">{x("طلبات الاشتراك", "Membership applications")}</h2>
        {apps.isLoading ? <Skeleton /> : apps.isError ? <Notice tone="bad" title={x("تعذّر التحميل", "Could not load")} body="" /> : apps.data!.length === 0 ? <Notice title={x("لا توجد طلبات", "No applications yet")} body="" /> :
          <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm"><thead className="text-start text-xs text-mute"><tr>{[x("الاسم", "Name"), "Telegram", x("الدولة", "Country"), x("الخطة", "Plan"), x("التواصل", "Contact"), x("التاريخ", "Date")].map((h) => <th key={h} className="py-2 text-start">{h}</th>)}</tr></thead>
            <tbody>{apps.data!.map((a) => <tr key={a.id} className="border-t border-white/10"><td className="py-2">{a.full_name}</td><td dir="ltr" className="text-start">@{a.telegram_username}</td><td>{a.country}</td><td>{a.plan}</td><td dir="ltr" className="text-start">{a.contact}</td><td dir="ltr" className="text-start text-xs text-mute">{new Date(a.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>}
      </div>
    </section>
  );
}
