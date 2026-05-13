import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Check,
  ChevronRight,
  Brain,
  CalendarDays,
  LayoutPanelTop,
  Sparkles,
} from "lucide-react";

import logo from "../../public/assets/imgs/etmam_logo.png";
import IsAuth from "../middleware/Auth";
import LangSwitch from "../components/langs/langSwitch";
import ThemeSwitch from "../components/themeSwitch";

export default function Home() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const features = [
    {
      id: "plan",
      title: t("home.features.plan.title"),
      subtitle: t("home.features.plan.subtitle"),
      description: t("home.features.plan.description"),
      icon: Brain,
      points: [
        t("home.features.plan.points.0"),
        t("home.features.plan.points.1"),
        t("home.features.plan.points.2"),
      ],
    },
    {
      id: "today",
      title: t("home.features.today.title"),
      subtitle: t("home.features.today.subtitle"),
      description: t("home.features.today.description"),
      icon: CalendarDays,
      points: [
        t("home.features.today.points.0"),
        t("home.features.today.points.1"),
        t("home.features.today.points.2"),
      ],
    },
    {
      id: "board",
      title: t("home.features.board.title"),
      subtitle: t("home.features.board.subtitle"),
      description: t("home.features.board.description"),
      icon: LayoutPanelTop,
      points: [
        t("home.features.board.points.0"),
        t("home.features.board.points.1"),
        t("home.features.board.points.2"),
      ],
    },
    {
      id: "ai",
      title: t("home.features.ai.title"),
      subtitle: t("home.features.ai.subtitle"),
      description: t("home.features.ai.description"),
      icon: Sparkles,
      points: [
        t("home.features.ai.points.0"),
        t("home.features.ai.points.1"),
        t("home.features.ai.points.2"),
      ],
    },
  ];

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [authed] = await IsAuth();
        if (!cancelled && authed) {
          navigate("/dashboard", { replace: true });
        }
      } catch (error) {
        console.error(error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <div
      className="bg-background text-foreground"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <header className="fixed inset-x-0 top-0 z-50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 overflow-hidden rounded-2">
              <img
                src={logo}
                alt="Etmam"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <div className="text-lg font-bold">{t("common.appName")}</div>
              <div className="text-xs text-muted-foreground">
                {t("home.header.tagline")}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <LangSwitch />
            <ThemeSwitch />

            <Link to="/login?isSignin=yes" className="hidden sm:block">
              <button className="rounded-2 px-4 py-2 text-sm font-medium text-foreground/80 transition hover:bg-secondary">
                {t("home.buttons.signIn")}
              </button>
            </Link>

            <Link to="/login?isSignin=false">
              <button className="rounded-2 bg-[var(--primary0)] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90">
                {t("home.buttons.register")}
              </button>
            </Link>
          </div>
        </div>
      </header>

      <main className="h-screen snap-y snap-mandatory overflow-y-auto scroll-smooth">
        <HeroSection t={t} />
        {features.map((feature, index) => (
          <FeatureSection key={feature.id} feature={feature} index={index} />
        ))}
        <FinalSection t={t} />
      </main>
    </div>
  );
}

function HeroSection({ t }) {
  return (
    <section className="relative flex h-screen snap-start items-center overflow-hidden px-4 pt-20 md:px-6">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-transparent" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-[var(--primary0)]/10 blur-3xl" />

      <div className="mx-auto max-w-5xl text-center">
        <div className="inline-flex items-center rounded-full bg-card/60 px-4 py-1.5 text-xs text-muted-foreground backdrop-blur">
          {t("home.hero.badge")}
        </div>

        <h1 className="mt-6 text-4xl font-semibold leading-tight md:text-6xl lg:text-7xl">
          {t("home.hero.titleLine1")}
          <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text font-extrabold text-transparent">
            {t("home.hero.titleLine2")}
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted-foreground md:text-lg">
          {t("home.hero.description")}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/login?isSignin=false">
            <button className="inline-flex items-center gap-2 rounded-2 bg-[var(--primary0)] px-5 py-3 text-sm font-medium text-white transition hover:opacity-90">
              {t("home.buttons.register")}
              <ChevronRight size={16} />
            </button>
          </Link>

          <Link to="/login?isSignin=yes">
            <button className="rounded-2 bg-card/70 px-5 py-3 text-sm font-medium text-foreground transition hover:bg-secondary">
              {t("home.buttons.signIn")}
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function FeatureSection({ feature, index }) {
  const Icon = feature.icon;
  const isEven = index % 2 === 0;

  return (
    <section className="relative flex h-screen snap-start items-center overflow-hidden px-4 pt-20 md:px-6">
      <div
        className={`absolute inset-0 -z-10 ${
          isEven
            ? "bg-gradient-to-br from-blue-500/8 via-transparent to-purple-500/8"
            : "bg-gradient-to-bl from-purple-500/8 via-transparent to-blue-500/8"
        }`}
      />
      <div
        className={`absolute -z-10 h-[26rem] w-[26rem] rounded-full blur-3xl ${
          isEven
            ? "right-[10%] top-[20%] bg-blue-500/10"
            : "left-[10%] top-[20%] bg-purple-500/10"
        }`}
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div className={`${isEven ? "lg:order-1" : "lg:order-2"}`}>
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--primary0)]/12 text-[var(--primary0)]">
            <Icon size={28} />
          </div>

          <div className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--primary0)]/80">
            {feature.subtitle}
          </div>

          <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl lg:text-6xl">
            {feature.title}
          </h2>

          <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground md:text-lg">
            {feature.description}
          </p>
        </div>

        <div className={`${isEven ? "lg:order-2" : "lg:order-1"}`}>
          <div className="space-y-4">
            {feature.points.map((point, idx) => (
              <CheckLoaderItem key={point} label={point} delay={idx * 140} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalSection({ t }) {
  return (
    <section className="relative flex h-screen snap-start items-center justify-center overflow-hidden px-4 pt-20 md:px-6">
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--primary0)]/10 via-transparent to-transparent" />

      <div className="mx-auto max-w-4xl text-center">
        <div className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--primary0)]/80">
          {t("home.final.eyebrow")}
        </div>

        <h2 className="mt-4 text-3xl font-semibold leading-tight md:text-5xl lg:text-6xl">
          {t("home.final.title")}
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted-foreground md:text-lg">
          {t("home.final.description")}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/login?isSignin=false">
            <button className="rounded-2 bg-[var(--primary0)] px-5 py-3 text-sm font-medium text-white transition hover:opacity-90">
              {t("home.buttons.register")}
            </button>
          </Link>

          <Link to="/login?isSignin=yes">
            <button className="rounded-2 bg-card/70 px-5 py-3 text-sm font-medium text-foreground transition hover:bg-secondary">
              {t("home.buttons.signIn")}
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function CheckLoaderItem({ label, delay = 0 }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setVisible(true), 200 + delay);
    return () => clearTimeout(id);
  }, [delay]);

  return (
    <div
      className={`flex items-center gap-4 rounded-3xl bg-card/50 px-5 py-4 backdrop-blur-sm transition-all duration-500 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-2 bg-background/80">
        <Check
          size={18}
          className={`text-[var(--primary0)] transition-all duration-500 ${
            visible ? "scale-100 opacity-100" : "scale-50 opacity-0"
          }`}
        />
      </div>

      <span className="text-base text-foreground">{label}</span>
    </div>
  );
}