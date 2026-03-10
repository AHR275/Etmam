import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import logo from "../assets/imgs/etmam_logo.png";
import IsAuth from "../middleware/Auth";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [isDark, setIsDark] = useState(() => localStorage.getItem("isDark") || false);
  // apply theme
  useEffect(() => {
    document.documentElement.classList.toggle("dark", !!isDark);
  }, [isDark]);

  // auth redirect
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [authed] = await IsAuth();
        if (!cancelled && authed) navigate("/dashboard", { replace: true });
      } catch (e) {
        console.error(e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-1">
          {/* Logo */}
          <div className="h-13 w-13 rounded-2  flex items-center justify-center  ">
            <img src={logo} alt={t("home.logoAlt")} />
          </div>

          {/* Brand */}
          <div className="leading-tight">
            <div className="font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
              {t("common.appName")}
            </div>
            <div className="text-xs text-muted-foreground">
              {t("home.brandSubtitle")}
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 pb-12 pt-6 md:grid-cols-2 md:items-center">
        {/* Left hero */}
        <section>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
            <span className="text-foreground"> {t("home.welcomeTo")} </span>{" "}
            <span className="font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
              {t("common.appName")}
            </span>
          </h1>

          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-xl">
            {t("home.heroDesc")}
          </p>

          <div className="mt-8 grid gap-3 max-w-xl ">
            <Feature title={t("home.features.dailyStreaks.title")} desc={t("home.features.dailyStreaks.desc")} />
            <Feature title={t("home.features.smartReminders.title")} desc={t("home.features.smartReminders.desc")} />
            <Feature title={t("home.features.weeklyMonthly.title")} desc={t("home.features.weeklyMonthly.desc")} />
          </div>

          {/* Mobile buttons */}
        </section>

        {/* Right card */}
        <section className="md:justify-self-end w-full max-w-md">
          <div className="rounded-2xl border border-border bg-card py-6 shadow-sm">
            <div className="flex items-center gap-3 border-b border-color-primary pl-2 pb-[5px]">
              <div className="ml-[13px] ">
                <div className="text-xl font-extrabold text-foreground text-primary">
                  {t("home.getStarted.title")}
                </div>
                <div className="text-sm text-muted-foreground">
                  {t("home.getStarted.subtitle")}
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3 px-6">
              <Link to="/login?isSignin=yes">
                <button
                  className="inline-flex items-center justify-center px-4 py-2 rounded-2
                    hover:bg-[var(--primary0)] hover:text-white transition-colors w-full"
                >
                  {t("home.buttons.signIn")}
                </button>
              </Link>

              <Link to="/login?isSignin=false">
                <button
                  className="inline-flex items-center justify-center px-4 py-2 rounded-2
                    hover:bg-[var(--primary0)] hover:text-white transition-colors w-full"
                >
                  {t("home.buttons.createAccount")}
                </button>
              </Link>
            </div>

            <div className="mt-5 text-xs text-muted-foreground text-center">
              {t("home.terms.prefix")}{" "}
              <span className="underline underline-offset-4">{t("home.terms.terms")}</span>{" "}
              {t("home.terms.and")}{" "}
              <span className="underline underline-offset-4">{t("home.terms.privacy")}</span>.
            </div>
          </div>

          {/* Small trust row */}
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            <span>{t("home.trustRow")}</span>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mx-auto max-w-6xl px-6 pb-10 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {t("common.appName")}. {t("home.footer.rights")}
      </footer>
    </div>
  );
}

function Feature({ title, desc }) {
  return (
    <div className="rounded-xl border border-border bg-card/50 p-4">
      <div className="text-sm font-semibold text-foreground skew-x-7 ">{title}</div>
      <div className="mt-1 text-sm text-muted-foreground">{desc}</div>
    </div>
  );
}