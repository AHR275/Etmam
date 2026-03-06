import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";

export default function LangSwitch() {
  const { i18n, t } = useTranslation();

  const current = i18n.language?.startsWith("ar") ? "ar" : "en";

  const toggle = () => {
    const next = current === "ar" ? "en" : "ar";
    i18n.changeLanguage(next);
    localStorage.setItem("lang", next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="p-3 rounded-circle hover:bg-accent  transition-colors"
      aria-label={t("lang.switchAria")}
      title={t("lang.switchTitle")}
    >
      <Globe className="w-5 h-5"/>
    </button>
  );
}