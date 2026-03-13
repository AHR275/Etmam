import { useContext, useMemo } from "react";
import {
  Sparkles,
  Flame,
  CheckCircle2,
  Clock3,
  Target,
  Plus,
  FolderKanban,
  ChevronRight,
  CalendarDays,
  Brain,
  ListTodo,
  BarChart3,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import MutemInput from "../../components/mutem";
import categoryEvaluation from "../../components/categoryEvaluation";
import { TasksContext } from "../../contexts/dashboardContexts";

function StatCard({ icon: Icon, title, value, subtitle }) {
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted-foreground)]">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-[var(--foreground)]">{value}</h3>
          {subtitle ? (
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">{subtitle}</p>
          ) : null}
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary0)]/10 text-[var(--primary0)]">
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function QuickAction({ icon: Icon, title, description, onClick }) {
  return (
    <button
      onClick={onClick}
      className="group w-full rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4 text-left shadow-sm transition hover:-translate-y-[1px] hover:border-[var(--primary0)]/40"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary0)]/10 text-[var(--primary0)]">
          <Icon size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-semibold text-[var(--foreground)]">{title}</h4>
            <ChevronRight
              size={16}
              className="text-[var(--muted-foreground)] transition group-hover:translate-x-0.5"
            />
          </div>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">{description}</p>
        </div>
      </div>
    </button>
  );
}

function SectionCard({ title, subtitle, action, children, className = "" }) {
  return (
    <section
      className={`rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 shadow-sm ${className}`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--foreground)]">{title}</h2>
          {subtitle ? (
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function TodayTaskItem({ title, time, priority, done = false }) {
  const priorityClass =
    priority === "high"
      ? "bg-red-500/10 text-red-500"
      : priority === "medium"
      ? "bg-amber-500/10 text-amber-500"
      : "bg-emerald-500/10 text-emerald-500";

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--background)]/60 p-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
          done
            ? "bg-emerald-500/10 text-emerald-500"
            : "bg-[var(--primary0)]/10 text-[var(--primary0)]"
        }`}
      >
        <CheckCircle2 size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="truncate font-medium text-[var(--foreground)]">{title}</h4>
          <span className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase ${priorityClass}`}>
            {priority}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <Clock3 size={13} />
          <span>{time}</span>
        </div>
      </div>
    </div>
  );
}

function InsightCard({ icon: Icon, title, text }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)]/60 p-4">
      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--primary0)]/10 text-[var(--primary0)]">
        <Icon size={18} />
      </div>
      <h4 className="font-semibold text-[var(--foreground)]">{title}</h4>
      <p className="mt-1 text-sm leading-6 text-[var(--muted-foreground)]">{text}</p>
    </div>
  );
}

function CategoryProgress({ name, tasks, percent, color }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)]/60 p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: color || "var(--primary0)" }}
          />
          <p className="truncate font-medium text-[var(--foreground)]">{name}</p>
        </div>
        <span className="text-xs font-semibold text-[var(--muted-foreground)]">{tasks}</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${percent}%`, backgroundColor: color || "var(--primary0)" }}
        />
      </div>
      <p className="mt-2 text-xs text-[var(--muted-foreground)]">{percent}% completed</p>
    </div>
  );
}

function getTodayYmd(toYMDInTZ, userTimeZone) {
  return toYMDInTZ ? toYMDInTZ(new Date(), userTimeZone) : new Date().toISOString().slice(0, 10);
}

function getTaskDateLabel(task, t, locale = "en") {
  if (task?.due_at) {
    const date = new Date(task.due_at);
    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    }
  }

  if (task?.time_of_day) {
    return task.time_of_day.slice(0, 5);
  }

  return t("dashboardIndex.anyTime", "Any time");
}

function getIsTaskCompletedOnDate(task, dateStr, toYMDInTZ, userTimeZone) {
  if (!Array.isArray(task?.completed_dates)) return false;

  return task.completed_dates.some((entry) => {
    const value = entry?.completed_on || entry;
    if (!value) return false;
    return toYMDInTZ ? toYMDInTZ(value, userTimeZone) === dateStr : String(value).slice(0, 10) === dateStr;
  });
}

function getTaskProgressPercent(task, dateStr, toYMDInTZ, userTimeZone) {
  const completedMain = getIsTaskCompletedOnDate(task, dateStr, toYMDInTZ, userTimeZone) ? 1 : 0;
  const subtasks = Array.isArray(task?.sub_tasks) ? task.sub_tasks : Array.isArray(task?.subtasks) ? task.subtasks : [];

  if (!subtasks.length) {
    return completedMain ? 100 : 0;
  }

  const completedSubtasks = subtasks.filter((subtask) =>
    getIsTaskCompletedOnDate(subtask, dateStr, toYMDInTZ, userTimeZone)
  ).length;

  return Math.round((completedSubtasks / subtasks.length) * 100);
}

export default function Index() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";

  const ctx = useContext(TasksContext);
  const {
    user,
    tasks = [],
    categories = [],
    dailyEvaluation = [],
    openAddTaskDialog,
    openAddCategoryDialog,
    toYMDInTZ,
    userTimeZone,
  } = ctx || {};

  const todayYmd = useMemo(() => getTodayYmd(toYMDInTZ, userTimeZone), [toYMDInTZ, userTimeZone]);

  const todayTasks = useMemo(() => {
    return (tasks || []).filter((task) => {
      if (task?.type === "one_time") {
        if (!task?.due_at) return false;
        return (toYMDInTZ ? toYMDInTZ(task.due_at, userTimeZone) : String(task.due_at).slice(0, 10)) === todayYmd;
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

  const todayStats = useMemo(() => {
    const completed = todayTasks.filter((task) =>
      getIsTaskCompletedOnDate(task, todayYmd, toYMDInTZ, userTimeZone)
    ).length;

    const sortedPreview = [...todayTasks]
      .sort((a, b) => {
        const order = { high: 0, medium: 1, low: 2 };
        const aPriority = order[a?.importance] ?? 3;
        const bPriority = order[b?.importance] ?? 3;
        if (aPriority !== bPriority) return aPriority - bPriority;

        const aDate = a?.due_at ? new Date(a.due_at).getTime() : Number.MAX_SAFE_INTEGER;
        const bDate = b?.due_at ? new Date(b.due_at).getTime() : Number.MAX_SAFE_INTEGER;
        return aDate - bDate;
      })
      .slice(0, 3);

    return {
      totalToday: todayTasks.length,
      completed,
      streak: user?.streak_current || 0,
      focusMinutes: Math.max(todayTasks.length * 25, 0),
      previewTasks: sortedPreview,
    };
  }, [todayTasks, todayYmd, toYMDInTZ, userTimeZone, user]);

  const completionRate = Math.max(
    0,
    Math.min(100, Math.round((todayStats.completed / Math.max(todayStats.totalToday, 1)) * 100))
  );

  const topTask = todayStats.previewTasks[0] || null;

  const previewCategories = useMemo(() => {
    return (categories || []).slice(0, 4).map((category) => {
      const categoryTasks = (tasks || []).filter((task) => task?.category_id === category?.id);
      const completedCount = categoryTasks.filter((task) =>
        getIsTaskCompletedOnDate(task, todayYmd, toYMDInTZ, userTimeZone)
      ).length;

      const percent = categoryTasks.length
        ? Math.round((completedCount / categoryTasks.length) * 100)
        : 0;

      return {
        name: category?.name || t("dashboardIndex.uncategorized", "Uncategorized"),
        tasks: t("dashboardIndex.tasksCount", { count: categoryTasks.length, defaultValue: `${categoryTasks.length} tasks` }),
        percent,
        color: category?.color,
      };
    });
  }, [categories, tasks, todayYmd, toYMDInTZ, userTimeZone, t]);

  const weeklyProgress = useMemo(() => {
    if (!Array.isArray(dailyEvaluation) || !dailyEvaluation.length) return null;
    return dailyEvaluation[dailyEvaluation.length - 1] || null;
  }, [dailyEvaluation]);

  return (
    <div className="min-h-screen bg-[var(--background)] px-3 py-4 sm:px-5 lg:px-7">
      <div className="mx-auto max-w-7xl space-y-4 sm:space-y-5">
        <section className="overflow-hidden rounded-[32px] border border-[var(--border)] bg-[var(--card)] shadow-sm">
          <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="p-5 sm:p-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)]">
                <Sparkles size={14} className="text-[var(--primary0)]" />
                {t("dashboardIndex.poweredByMutem", "Powered by Mutem")}
              </div>

              <h1 className="mt-4 text-3xl font-black tracking-tight text-[var(--foreground)] sm:text-4xl">
                {t("dashboardIndex.welcomeBack", { name: user?.username || user?.name || t("dashboardIndex.there", "there") })}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted-foreground)] sm:text-base">
                {t(
                  "dashboardIndex.heroDescription",
                  "Your smart command center for planning, focusing, and finishing what matters today."
                )}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  icon={ListTodo}
                  title={t("dashboardIndex.todayTasks", "Today's Tasks")}
                  value={todayStats.totalToday}
                  subtitle={t("dashboardIndex.completedSoFar", { count: todayStats.completed, defaultValue: `${todayStats.completed} completed so far` })}
                />
                <StatCard
                  icon={Target}
                  title={t("dashboardIndex.completion", "Completion")}
                  value={`${completionRate}%`}
                  subtitle={t("dashboardIndex.keepMomentum", "Keep the momentum going")}
                />
                <StatCard
                  icon={Flame}
                  title={t("dashboardIndex.dailyStreak", "Daily Streak")}
                  value={t("dashboardIndex.daysCount", { count: todayStats.streak, defaultValue: `${todayStats.streak} days` })}
                  subtitle={t("dashboardIndex.consistencyBuilds", "Consistency builds results")}
                />
                <StatCard
                  icon={Clock3}
                  title={t("dashboardIndex.focusTime", "Focus Time")}
                  value={`${todayStats.focusMinutes}m`}
                  subtitle={t("dashboardIndex.trackedToday", "Suggested today")}
                />
              </div>
            </div>

            <div className="border-t border-[var(--border)] bg-[var(--background)]/50 p-5 sm:p-7 lg:border-l lg:border-t-0">
              <div className={`mb-3 flex items-center gap-2 ${isRtl ? "flex-row-reverse text-right" : ""}`}>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary0)]/10 text-[var(--primary0)]">
                  <Brain size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-[var(--foreground)]">{t("dashboardIndex.mutemAssistant", "Mutem Assistant")}</h2>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    {t("dashboardIndex.mutemDescription", "Plan, organize, and capture tasks naturally.")}
                  </p>
                </div>
              </div>

              <div className="rounded-[26px] border border-[var(--border)] bg-[var(--card)] p-3 sm:p-4">
                <MutemInput />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <QuickAction
                  icon={Sparkles}
                  title={t("dashboardIndex.planMyDay", "Plan my day")}
                  description={t("dashboardIndex.planMyDayDesc", "Let Mutem sort tasks by energy, urgency, and priority.")}
                />
                <QuickAction
                  icon={Plus}
                  title={t("dashboardIndex.quickCapture", "Quick capture")}
                  description={t("dashboardIndex.quickCaptureDesc", "Add a task fast and organize it later with AI help.")}
                  onClick={openAddTaskDialog}
                />
                <QuickAction
                  icon={FolderKanban}
                  title={t("dashboardIndex.createCategory", "Create category")}
                  description={t("dashboardIndex.createCategoryDesc", "Start a new area for study, work, personal, or goals.")}
                  onClick={openAddCategoryDialog}
                />
                <QuickAction
                  icon={BarChart3}
                  title={t("dashboardIndex.reviewProgress", "Review progress")}
                  description={t("dashboardIndex.reviewProgressDesc", "Get a summary of your pace and what needs attention.")}
                  onClick={() => navigate("/progress")}
                />
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <SectionCard
            title={t("dashboardIndex.todayInMotion", "Today in motion")}
            subtitle={t("dashboardIndex.todayInMotionDesc", "A more alive and focused view of what you should work on next.")}
            action={
              <button
                onClick={() => navigate("/today")}
                className="rounded-full bg-[var(--primary0)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
              >
                {t("dashboardIndex.openTodayPage", "Open today page")}
              </button>
            }
          >
            <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="rounded-[24px] bg-[var(--background)]/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--muted-foreground)]">{t("dashboardIndex.nextFocus", "Next focus")}</p>
                    <h3 className="mt-1 text-xl font-bold text-[var(--foreground)]">
                      {topTask?.title || t("dashboardIndex.noFocusTask", "No task selected yet")}
                    </h3>
                  </div>
                  <div className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-500">
                    {t("dashboardIndex.bestTaskNow", "Best task now")}
                  </div>
                </div>

                <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">
                  {topTask
                    ? t(
                        "dashboardIndex.focusRecommendation",
                        "Mutem suggests starting with the highest-impact task while your energy is still high."
                      )
                    : t("dashboardIndex.noTasksToday", "You do not have tasks scheduled for today yet.")}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={() => topTask && navigate("/today")}
                    className="rounded-full bg-[var(--primary0)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    {t("dashboardIndex.startFocusSession", "Start focus session")}
                  </button>
                  <button
                    onClick={() => topTask && navigate("/today")}
                    className="rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition hover:border-[var(--primary0)]/40"
                  >
                    {t("dashboardIndex.breakIntoSubtasks", "Break into subtasks")}
                  </button>
                </div>

                <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--foreground)]">{t("dashboardIndex.todaysProgress", "Today's progress")}</span>
                    <span className="text-sm text-[var(--muted-foreground)]">{completionRate}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--border)]">
                    <div
                      className="h-full rounded-full bg-[var(--primary0)] transition-all"
                      style={{ width: `${completionRate}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                    {t("dashboardIndex.completedOutOfTotal", {
                      completed: todayStats.completed,
                      total: todayStats.totalToday,
                      defaultValue: `${todayStats.completed} of ${todayStats.totalToday} tasks completed.`,
                    })}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {todayStats.previewTasks.length ? (
                  todayStats.previewTasks.map((task, index) => (
                    <TodayTaskItem
                      key={task.id || `${task.title}-${index}`}
                      title={task.title || t("dashboardIndex.taskLabel", { index: index + 1, defaultValue: `Task ${index + 1}` })}
                      time={getTaskDateLabel(task, t, i18n.language === "ar" ? "ar" : "en")}
                      priority={task.importance || "medium"}
                      done={getIsTaskCompletedOnDate(task, todayYmd, toYMDInTZ, userTimeZone)}
                    />
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--background)]/40 p-5 text-sm text-[var(--muted-foreground)]">
                    {t("dashboardIndex.noTasksCard", "No tasks for today yet. Add one or ask Mutem to plan your day.")}
                  </div>
                )}
              </div>
            </div>
          </SectionCard>

          <div className="grid gap-4">
            <SectionCard
              title={t("dashboardIndex.mutemInsights", "Mutem insights")}
              subtitle={t("dashboardIndex.mutemInsightsDesc", "Small smart nudges that make the dashboard feel alive.")}
            >
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                <InsightCard
                  icon={CalendarDays}
                  title={t("dashboardIndex.bestTimeToFocus", "Best time to focus")}
                  text={t(
                    "dashboardIndex.bestTimeToFocusDesc",
                    "You usually complete important tasks faster in the morning. Start with a deep-work task now."
                  )}
                />
                <InsightCard
                  icon={Sparkles}
                  title={t("dashboardIndex.quickOptimization", "Quick optimization")}
                  text={
                    weeklyProgress
                      ? t("dashboardIndex.quickOptimizationDynamic", {
                          value: weeklyProgress.score ?? weeklyProgress.value ?? 0,
                          defaultValue: `Your recent performance score is ${weeklyProgress.score ?? weeklyProgress.value ?? 0}. Keep your momentum going.`,
                        })
                      : t(
                          "dashboardIndex.quickOptimizationDesc",
                          "You have medium-priority tasks that can be grouped together and finished in one session."
                        )
                  }
                />
              </div>
            </SectionCard>

            <SectionCard
              title={t("dashboardIndex.categoryMomentum", "Category momentum")}
              subtitle={t(
                "dashboardIndex.categoryMomentumDesc",
                "A compact category section that feels more visual and rewarding."
              )}
              action={
                <button
                  onClick={() => navigate("/categories")}
                  className="text-sm font-semibold text-[var(--primary0)]"
                >
                  {t("dashboardIndex.viewAll", "View all")}
                </button>
              }
            >
             <categoryEvaluation/>
            </SectionCard>
          </div>
        </div>
      </div>
    </div>
  );
}
