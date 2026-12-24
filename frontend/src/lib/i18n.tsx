import { createContext, useContext, useEffect, useState, ReactNode } from "react";
export type Lang = "ar" | "en";
export const dict = {
  ar: {
    brand: "GA Trading", nav_home: "الرئيسية", nav_signals: "التوصيات", nav_results: "النتائج", nav_market: "السوق",
    nav_edu: "التعليم", nav_vip: "العضوية", nav_broker: "الوسيط", nav_tools: "الأدوات", nav_gallery: "المعرض", login: "دخول", lang: "English",
    h1: "مش مجرد توصيات.. نظام متكامل لمتابعة السوق وفهم حركة التداول.",
    sub: "تحليلات فنية، متابعة للصفقات، إدارة للمخاطر، ومحتوى تعليمي يساعدك على تطوير مهاراتك في أسواق الفوركس.",
    cta1: "اكتشف خدماتنا", cta2: "انضم لقناتنا على Telegram", cta3: "استكشف النتائج",
    market_title: "نظرة على السوق", market_off: "بيانات الأسعار غير متاحة", market_off_d: "لم يتم ربط مزوّد بيانات بعد. لن نعرض أي أسعار تقديرية. أضف مفتاح المزوّد في إعدادات الخادم لتفعيل الأسعار الحية.",
    services_title: "ماذا نقدّم", why_title: "ليه تتابعنا؟",
    risk_title: "تنبيه المخاطر", risk: "التداول في الفوركس والأدوات ذات الرافعة المالية ينطوي على مخاطر عالية وقد تخسر رأس مالك بالكامل. النتائج السابقة لا تضمن نتائج مستقبلية. المحتوى للمعلومات والتعليم فقط وليس نصيحة استثمارية.",
    affiliate: "إفصاح: رابط التسجيل مع الوسيط هو رابط إحالة، وقد تحصل GA على عمولة عند تسجيلك. التسجيل والإيداع منفصلان عن الاشتراك المدفوع، ولا نضمن سلامة الوسيط أو أي ربح.",
    soon: "هذه الصفحة تُبنى في المرحلة التالية.", support: "الدعم على Telegram", rights: "جميع الحقوق محفوظة",
    services: [["تحليلات فنية", "مستويات دخول ووقف خسارة وأهداف واضحة لكل صفقة."], ["متابعة الصفقات", "تحديث حالة كل صفقة حتى الإغلاق، بنتيجة مسجّلة بالنقاط."], ["كورس مجاني للمبتدئين", "من أساسيات الفوركس حتى إدارة المخاطر وعلم نفس التداول."], ["أدوات حساب", "حجم اللوت وقيمة النقطة والمخاطرة والعائد في مكان واحد."]],
    why: ["تحليل منظم بمستويات دخول وخروج واضحة", "نتائج تاريخية تُحسب من صفقات مسجّلة", "توثيق ثابت لكل صفقة", "وعي بإدارة المخاطر", "موارد تعليمية للمبتدئين", "دعم مستمر بخصوص طرق التمويل مع الوسيط"],
  },
  en: {
    brand: "GA Trading", nav_home: "Home", nav_signals: "Signals", nav_results: "Results", nav_market: "Market",
    nav_edu: "Education", nav_vip: "Membership", nav_broker: "Broker", nav_tools: "Tools", nav_gallery: "Gallery", login: "Log in", lang: "عربي",
    h1: "More than signals: a complete system to follow the market and understand price action.",
    sub: "Technical analysis, trade tracking, risk management and educational content to help you grow your Forex skills.",
    cta1: "Explore our services", cta2: "Join our Telegram channel", cta3: "View results",
    market_title: "Market overview", market_off: "Price data unavailable", market_off_d: "No market data provider is connected yet. We never show estimated prices. Add the provider key in the server settings to enable live prices.",
    services_title: "What we offer", why_title: "Why follow us?",
    risk_title: "Risk warning", risk: "Trading Forex and leveraged products carries a high level of risk and you may lose all your capital. Past results do not guarantee future performance. Content is for information and education only, not investment advice.",
    affiliate: "Disclosure: the broker registration link is a referral link and GA may earn a commission when you sign up. Registering and depositing are separate from a paid subscription. We do not guarantee the broker's safety or any profit.",
    soon: "This page is built in the next phase.", support: "Telegram support", rights: "All rights reserved",
    services: [["Technical analysis", "Clear entry, stop loss and targets for every trade."], ["Trade tracking", "Every trade is updated until close, with the result recorded in pips."], ["Free beginner course", "From Forex basics to risk management and trading psychology."], ["Calculators", "Lot size, pip value, risk and reward in one place."]],
    why: ["Organized analysis with clear levels", "Historical results calculated from recorded trades", "Consistent trade documentation", "Risk management awareness", "Educational resources for beginners", "Ongoing support on broker funding methods"],
  },
};
type Ctx = { lang: Lang; t: (typeof dict)["ar"]; toggle: () => void };
const L = createContext<Ctx>(null!);
export const useI18n = () => useContext(L);
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("lang") as Lang) || "ar");
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("lang", lang);
  }, [lang]);
  return <L.Provider value={{ lang, t: dict[lang], toggle: () => setLang(lang === "ar" ? "en" : "ar") }}>{children}</L.Provider>;
}
