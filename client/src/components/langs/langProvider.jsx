import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function LangProvider({ children }) {
  const { i18n } = useTranslation();

  useEffect(() => {
    const lang = i18n.language?.startsWith("ar") ? "ar" : "en";

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    localStorage.setItem("lang", lang);
  }, [i18n.language]);

  return children;
}