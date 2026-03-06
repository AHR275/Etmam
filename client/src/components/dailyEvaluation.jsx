import { useMemo, useState, useContext } from "react";
import { useTranslation } from "react-i18next";
import { TasksContext } from "../contexts/dashboardContexts";

// Convert timestamp to local YYYY-MM-DD
const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

function localYMD(ts, tz = userTz) {
  if (!ts) return null;
  const d = new Date(ts);
  return d.toLocaleDateString("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function DailyEvaluation() {
  const { t } = useTranslation();
  const evaluations = useContext(TasksContext).dailyEvaluation;
  const [selected, setSelected] = useState(null);

  // Map DB data by local date
  const evalMap = useMemo(() => {
    const map = new Map();
    evaluations.forEach((e) => {
      const key = localYMD(e.day); // use localYMD instead of UTC ISO
      map.set(key, e);
    });
    return map;
  }, [evaluations]);

  // ---- Date Helpers ----
  const pad = (n) => String(n).padStart(2, "0");

  const toYMDLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  const addDays = (d, days) => {
    const x = new Date(d);
    x.setDate(x.getDate() + days);
    return x;
  };

  const weekdayMon0 = (d) => (d.getDay() + 6) % 7; // Mon=0
  const startOfWeekMon = (d) => addDays(d, -weekdayMon0(d));
  const endOfWeekSun = (d) => addDays(d, 6 - weekdayMon0(d));

  const today = new Date();
  const todayStr = toYMDLocal(today);

  const rangeStart = startOfWeekMon(addDays(today, -33));
  const rangeEnd = addDays(endOfWeekSun(today), 7);

  // ---- Build weeks ----
  const weeks = useMemo(() => {
    const out = [];
    let cursor = new Date(rangeStart);
    while (cursor <= rangeEnd) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        week.push(toYMDLocal(addDays(cursor, i)));
      }
      out.push(week);
      cursor = addDays(cursor, 7);
    }
    return out;
  }, []);

  // ---- Status logic from DB ----
  const getStatus = (dateStr) => {
    if (dateStr > todayStr) {
      return { color: "#9ca3af", label: t("dashboard.evaluation.future"), due: 0, done: 0 };
    }

    const row = evalMap.get(dateStr);

    if (!row) {
      return { color: "#3b82f6", label: t("dashboard.evaluation.noTasks"), due: 0, done: 0 };
    }

    const { total_due_tasks, total_done_tasks, status } = row;

    if (status === "all_done") {
      return {
        color: "#fbbf24",
        label: t("dashboard.evaluation.allDone"),
        due: total_due_tasks,
        done: total_done_tasks,
      };
    }
    if (status === "partial_done") {
      return {
        color: "#10b981",
        label: t("dashboard.evaluation.partial"),
        due: total_due_tasks,
        done: total_done_tasks,
      };
    }
    return {
      color: "#ef4444",
      label: t("dashboard.evaluation.noneDone"),
      due: total_due_tasks,
      done: total_done_tasks,
    };
  };

  return (
    <div className="w-full h-[700px] max-w-lg rounded-2xl border border-border bg-card p-8 shadow-sm text-center ">
      <div className="text-3xl font-semibold text-center mb-3">
        {t("dashboard.evaluation.weeksTitle")}
      </div>

      {/* Weekdays header */}
      <div className="grid grid-cols-7 gap-2 mb-3 text-sm font-medium text-muted-foreground">
        {[
          t("dashboard.evaluation.weekdays.mon"),
          t("dashboard.evaluation.weekdays.tue"),
          t("dashboard.evaluation.weekdays.wed"),
          t("dashboard.evaluation.weekdays.thu"),
          t("dashboard.evaluation.weekdays.fri"),
          t("dashboard.evaluation.weekdays.sat"),
          t("dashboard.evaluation.weekdays.sun"),
        ].map((d) => (
          <div key={d} className="text-center">
            {d}
          </div>
        ))}
      </div>

      <div className="space-y-5">
        {weeks.map((week) => (
          <div key={week[0]} className="relative">
            {/* Month labels */}
            {week.map((dateStr, i) => {
              const d = new Date(dateStr + "T12:00:00"); // noon avoids TZ issues
              if (d.getDate() === 1) {
                const monthName = d.toLocaleDateString("en", { month: "long" });
                return (
                  <div
                    key={"label-" + dateStr}
                    className="absolute text-sm font-semibold"
                    style={{ top: -20, left: `calc(${(i * 100) / 7}% + 2px)` }}
                  >
                    {monthName}
                  </div>
                );
              }
              return null;
            })}

            <div className="grid grid-cols-7 gap-1">
              {week.map((dateStr) => {
                const status = getStatus(dateStr);
                const dayNum = Number(dateStr.slice(-2));
                const isSelected = selected?.dateStr === dateStr;

                return (
                  <button
                    key={dateStr}
                    onClick={() =>
                      setSelected({
                        dateStr,
                        ...status,
                      })
                    }
                    className={`min-w-[45px] max-w-13 aspect-square flex items-center justify-center text-xs font-semibold
                                rounded-2 border transition hover:scale-105
                                ${isSelected ? "ring-2 ring-black/30" : ""}`}
                    style={{
                      backgroundColor: status.color,
                      borderColor: "rgba(0,0,0,0.2)",
                    }}
                    aria-label={t("dashboard.evaluation.selectDayAria", { date: dateStr })}
                  >
                    <span className="text-white drop-shadow">{dayNum}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Selected summary */}
      <div className="mt-8 flex justify-center">
        <div
          className="min-w-[220px] rounded-2xl px-6 py-3 bg-card text-center font-semibold border-2 transition-all"
          style={{
            borderColor: selected?.color || "#e5e7eb",
            color: selected?.color || "inherit",
          }}
        >
          {selected ? (
            <>
              <div className="text-sm opacity-80">{selected.dateStr}</div>
              <div className="text-lg">
                {selected.label === t("dashboard.evaluation.future")
                  ? t("dashboard.evaluation.future")
                  : selected.label === t("dashboard.evaluation.noTasks")
                  ? t("dashboard.evaluation.noTasks")
                  : `${selected.done} / ${selected.due}`}
              </div>
            </>
          ) : (
            <div>{t("dashboard.evaluation.selectADay")}</div>
          )}
        </div>
      </div>
    </div>
  );
}