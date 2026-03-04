import { useTranslation } from "react-i18next";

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
      className="px-3 py-2 rounded-2 border border-border hover:bg-secondary transition-colors"
      aria-label={t("lang.switchAria")}
      title={t("lang.switchTitle")}
    >
      {current === "ar" ? "EN" : "عربي"}
    </button>
  );
}