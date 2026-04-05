import { useContext, useMemo, useCallback } from "react";

import { useNavigate } from "react-router-dom";
// import {}
import {
  CheckCircle2,
  Flame,
  Trophy,
  Clock3,
  Target,
} from "lucide-react";
import { useTranslation } from "react-i18next";


import MutemPanel from "../../components/mutem/mutem-panel";
import { MutemProvider } from "../../contexts/mutemContext";

import { TasksContext } from "../../contexts/dashboardContexts";

function InfoCard({ icon: Icon, title, value, subtitle, to  }) {
  const navigate = useNavigate();
  return (
    <div className="rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm"
    onClick={()=>{navigate(to)}}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-[var(--muted-foreground)]">{title}</p>
          <h3 className="mt-3 text-3xl font-black text-[var(--foreground)]">{value}</h3>
          {subtitle ? (
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">{subtitle}</p>
          ) : null}
        </div>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary0)]/10 text-[var(--primary0)]">
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function getTodayYmd(toYMDInTZ, userTimeZone) {
  return toYMDInTZ ? toYMDInTZ(new Date(), userTimeZone) : new Date().toISOString().slice(0, 10);
}

function isCompletedOnDate(task, dateStr, toYMDInTZ, userTimeZone) {
  const completedDates = task?.completedDates || task?.completed_dates || [];
  if (!Array.isArray(completedDates)) return false;

  return completedDates.some((entry) => {
    const value = entry?.completed_on || entry?.date || entry;
    if (!value) return false;
    return toYMDInTZ ? toYMDInTZ(value, userTimeZone) === dateStr : String(value).slice(0, 10) === dateStr;
  });
}

function getUpcomingTimeLabel(task, language) {
  if (!task?.due_at) return null;

  const date = new Date(task.due_at);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat(language === "ar" ? "ar" : "en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function Index() {
  const { t, i18n } = useTranslation();
  const ctx = useContext(TasksContext);

  const user = ctx?.app?.user;
  const tasks = ctx?.categories?.tasks?.values?.items || [];
  const toYMDInTZ = ctx?.app?.toYMDInTZ;
  const userTimeZone = ctx?.app?.userTimeZone;

  const todayYmd = useMemo(
    () => getTodayYmd(toYMDInTZ, userTimeZone),
    [toYMDInTZ, userTimeZone]
  );

  const todayTasks = useMemo(() => {
    return (tasks || []).filter((task) => {
      if (task?.type === "one_time") {
        if (!task?.due_at) return false;
        const dueYmd = toYMDInTZ
          ? toYMDInTZ(task.due_at, userTimeZone)
          : String(task.due_at).slice(0, 10);
        return dueYmd === todayYmd;
      }

      if (task?.type === "recurring") {
        const start = task?.recurrence_start_date;
        const end = task?.recurrence_end_date;
        if (start && todayYmd < start) return false;
        if (end && todayYmd > end) return false;
        return true;
      }

      return false;
    });
  }, [tasks, todayYmd, toYMDInTZ, userTimeZone]);

  const todayCompletedCount = useMemo(() => {
    return todayTasks.filter((task) =>
      isCompletedOnDate(task, todayYmd, toYMDInTZ, userTimeZone)
    ).length;
  }, [todayTasks, todayYmd, toYMDInTZ, userTimeZone]);

  const nearestUpcomingTask = useMemo(() => {
    const now = Date.now();

    return (
      (tasks || [])
        .filter((task) => {
          if (!task?.due_at) return false;
          const time = new Date(task.due_at).getTime();
          if (Number.isNaN(time) || time < now) return false;
          return !isCompletedOnDate(task, todayYmd, toYMDInTZ, userTimeZone);
        })
        .sort((a, b) => new Date(a.due_at).getTime() - new Date(b.due_at).getTime())[0] || null
    );
  }, [tasks, todayYmd, toYMDInTZ, userTimeZone]);

  const highPriorityOpenCount = useMemo(() => {
    return (tasks || []).filter((task) => {
      const isHigh = task?.importance === "high";
      const completed = isCompletedOnDate(task, todayYmd, toYMDInTZ, userTimeZone);
      return isHigh && !completed;
    }).length;
  }, [tasks, todayYmd, toYMDInTZ, userTimeZone]);

  const applyDashboardMutemItems = useCallback(
    ({ categories: createdCategories = [], tasks: createdTasks = [] }) => {
      if (createdCategories.length) {
        ctx?.categories?.values?.setItems?.((prev) => [...createdCategories, ...prev]);
      }

      if (createdTasks.length) {
        ctx?.categories?.tasks?.values?.setItems?.((prev) => [...createdTasks, ...prev]);
      }
    },
    [ctx]
  );

  return (
    <>
      <div className=" bg-[var(--background)] px-3 py-4 sm:px-5 lg:px-7  mb-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 md:mb-10 sm:mb-9">
            <h1 className="text-3xl font-black tracking-tight text-[var(--foreground)] sm:text-4xl">
              {t("dashboardIndex.welcomeBack", {
                name: user?.username || user?.name || t("dashboardIndex.there", "there"),
                defaultValue: `Welcome back, ${user?.username || user?.name || "there"}`,
              })}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted-foreground)] sm:text-base">
              {t("dashboardIndex.simpleSubtitle", "A quick view of what matters right now.")}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <InfoCard
              icon={CheckCircle2}
              to="/dashboard/today"
              title={t("dashboardIndex.todayOverview", "Today's tasks")}
              value={`${todayCompletedCount}/${todayTasks.length}`}
              subtitle={t("dashboardIndex.todayOverviewSubtitle", {
                completed: todayCompletedCount,
                total: todayTasks.length,
                defaultValue: `${todayCompletedCount} done out of ${todayTasks.length}`,
              })}
            />

            <InfoCard
              icon={Flame}
              to="/dashboard/evaluation"
              title={t("dashboardIndex.streaks", "Streaks")}
              value={t("dashboardIndex.streakValue", {
                current: user?.streak_current || 0,
                best: user?.streak_best || 0,
                defaultValue: `${user?.streak_current || 0} / ${user?.streak_best || 0}`,
              })}
              subtitle={t("dashboardIndex.streaksSubtitle", {
                current: user?.streak_current || 0,
                best: user?.streak_best || 0,
                defaultValue: `Current ${user?.streak_current || 0} • Best ${user?.streak_best || 0}`,
              })}
            />

            <InfoCard
              icon={Clock3}
              to="/dashboard/today"
              title={t("dashboardIndex.nearestUpcoming", "Nearest upcoming")}
              value={nearestUpcomingTask?.title || t("dashboardIndex.noUpcomingTask", "No upcoming task")}
              subtitle={
                nearestUpcomingTask
                  ? getUpcomingTimeLabel(nearestUpcomingTask, i18n.language) ||
                    t("dashboardIndex.anyTime", "Any time")
                  : t("dashboardIndex.allCaughtUp", "You're all caught up.")
              }
            />

            <InfoCard
              icon={Target}
              to="/dashboard/today"
              title={t("dashboardIndex.highPriority", "High priority")}
              value={highPriorityOpenCount}
              subtitle={t("dashboardIndex.highPrioritySubtitle", {
                count: highPriorityOpenCount,
                defaultValue: `${highPriorityOpenCount} open high-priority tasks`,
              })}
            />
          </div>
        </div>
      </div>

     
        <div className="mx-auto max-w-7xl md:max-w-5xl px-3 py-3  sm:px-5 lg:px-7">
          <MutemProvider
            scope="dashboard"
            applyCreatedItems={applyDashboardMutemItems}
            initialInsight={{
              title: t("mutem.insightTitle", "Mutem advice for today"),
              text:
                todayTasks.length === 0
                  ? t("mutem.insightEmpty", "Your schedule is open. We can sketch a calm plan for today.")
                  : t(
                      "mutem.insightLoaded",
                      "You already have momentum on the board. Ask Mutem to sort priorities or turn ideas into tasks."
                    ),
            }}
            placeholder={t(
              "mutem.placeholder",
              "Ask Mutem to organize your day, answer a question, or create tasks..."
            )}
          >
            <MutemPanel />
          </MutemProvider>
        </div>
      
    </>
  );
}
