import { useContext } from "react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { TasksContext } from "../contexts/dashboardContexts";

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

function percent(done, total) {
  if (!total || total <= 0) return 0;
  return clamp(Math.round((done / total) * 100));
}

/**
 * Props:
 * categories: Array<{ name: string, color: string, total_done: number, total_due: number }>
 */
export default function CategoryEvaluation() {
  const { t } = useTranslation();
  const categories = useContext(TasksContext).categoryEvaluation;

  const normalized = useMemo(() => {
    return categories.map((c) => {
      const total = Number(c.total_due_tasks ?? 0);
      const done = Number(c.total_done_tasks ?? 0);
      return {
        name: c.name,
        color: c.color || "#3b82f6",
        total,
        done,
        pct: percent(done, total),
      };
    });
  }, [categories]);

  const [activeIndex, setActiveIndex] = useState(() => (normalized.length ? 0 : -1));
  const active = activeIndex >= 0 ? normalized[activeIndex] : null;

  const hexToRgba = (hex, opacity) => {
    if (!hex || typeof hex !== "string" || !hex.startsWith("#") || hex.length !== 7) return undefined;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  return (
    <div
      dir="ltr"
      className="w-full grid grid-rows-[15%_57%_24%]   h-[700px] max-w-lg rounded-2xl border border-border bg-card p-8 shadow-sm text-center"
    >
      {/* Title */}
      <div className="">
        <h2 className="text-xl font-semibold text-foreground">
          {t("dashboard.categoryEvaluation.title")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t("dashboard.categoryEvaluation.subtitle")}
        </p>
      </div>

      {/* Bars */}
      <div className=" flex flex-col gap-1  overflow-y-auto ">
        {normalized.map((c, idx) => {
          const isActive = idx === activeIndex;
          const backgroundColor = c ? hexToRgba(c.color, 0.2) : undefined;
          const activeBackgroundColor = c ? hexToRgba(c.color, 0.4) : undefined;
          const barBackgroundColor = c ? hexToRgba(c.color, 1) : undefined;

          return (
            <button
              key={`${c.name}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={[
                "w-full   gap-1 rounded-2 p-2 transition",
                "hover:bg-muted/40",
                isActive ? "border-2" : null,
              ].join(" ")}
              style={{
                backgroundColor: isActive ? activeBackgroundColor : backgroundColor,
                borderColor: barBackgroundColor,
              }}
              aria-label={t("dashboard.categoryEvaluation.selectAria", { name: c.name })}
            >
              <div className="min-w-[110px] text-left mb-2">
                <div className="text-sm font-medium text-foreground">{c.name}</div>
              </div>

              {/* Progress track */}
              <div className="flex-1">
                <div className="h-5 rounded-full bg-muted overflow-hidden border border-border">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${c.pct}%`,
                      backgroundColor: barBackgroundColor,
                    }}
                  />
                </div>

                <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{c.pct}%</span>
                  <span>
                    {c.done} / {c.total || 0}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Details card */}
      <div className=" mt-2">
        {active ? (
          <div
            className="rounded-2xl border-2 p-4 bg-card shadow-sm mt-auto"
            style={{
              borderColor: active.color,
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-lg font-semibold" style={{ color: active.color }}>
                  {active.name}
                </div>
                <div className="text-sm text-muted-foreground">
                  {t("dashboard.categoryEvaluation.selectedCategory")}
                </div>
              </div>

              <div
                className="rounded-xl  px-4 py-2 text-center "
                style={{
                  borderColor: active.color,
                  color: active.color,
                }}
              >
                <div className="text-sm font-semibold">
                  {active.done} / {active.total || 0}
                </div>
              </div>
            </div>

            <div className="mt-4 h-3 rounded-full bg-muted overflow-hidden border border-border ">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${active.pct}%`, backgroundColor: active.color }}
              />
            </div>

            <div className="mt-2 text-xs text-muted-foreground ">
              {t("dashboard.categoryEvaluation.completion")}{" "}
              <span style={{ color: active.color, fontWeight: 600 }}>{active.pct}%</span>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border p-4 text-sm text-muted-foreground">
            {t("dashboard.categoryEvaluation.noCategories")}
          </div>
        )}
      </div>
    </div>
  );
}