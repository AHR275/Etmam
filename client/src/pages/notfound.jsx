import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function NotFound() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 shadow-sm text-center">
        <div className="text-6xl font-bold text-primary">404</div>

        <h1 className="mt-3 text-2xl font-semibold">{t("notFound.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("notFound.description")}</p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className=" px-4 py-2 rounded-2 border border-primary hover:bg-[var(--primary0)] hover:text-white transition"
          >
            {t("notFound.goBack")}
          </button>
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 rounded-2 border  border-primary hover:bg-[var(--primary0)] hover:text-white transition"
          >
            {t("notFound.goHome")}
          </button>
        </div>
      </div>
    </div>
  );
}