import { useLocation } from "react-router-dom";
import { useI18n } from "../lib/i18n";
export default function Placeholder() {
  const { t } = useI18n(); const { pathname } = useLocation();
  return <div className="mx-auto max-w-3xl px-4 py-24 text-center"><h1 className="mb-3 text-2xl font-bold text-gold2 font-en">{pathname}</h1><p className="text-mute">{t.soon}</p></div>;
}
