import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function MutemWelcomeCard({
  user,
  todayTasks,
  todayCompletedCount,
  highPriorityOpenCount,
  nearestUpcomingTask,
}) {
  const { t } = useTranslation();

  function generateAdvice() {
    if (todayTasks.length === 0) {
      return t(
        "mutem.welcome.noTasks",
        "Your schedule is clear today. Want me to plan something productive?"
      );
    }

    if (todayCompletedCount === 0 && todayTasks.length > 0) {
      return t(
        "mutem.welcome.startTask",
        "Try completing one short task first to build momentum."
      );
    }

    if (highPriorityOpenCount > 3) {
      return t(
        "mutem.welcome.priorityFocus",
        "You have several high-priority tasks. Focus on the most impactful one."
      );
    }

    if (todayCompletedCount >= 3) {
      return t(
        "mutem.welcome.goodMomentum",
        "Nice progress today. Keep the momentum going."
      );
    }

    if (nearestUpcomingTask) {
      return t(
        "mutem.welcome.upcomingReminder",
        "You have an upcoming task soon. Preparing early could help."
      );
    }

    return t(
      "mutem.welcome.default",
      "Need help organizing your day? Ask Mutem."
    );
  }

  const advice = generateAdvice();

  return (
    <div className="mb-5 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary0)]/10 text-[var(--primary0)]">
          <Sparkles size={20} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[var(--foreground)]">
            {t("mutem.welcome.title", "Mutem suggestion")}
          </p>

          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            {advice}
          </p>
        </div>
      </div>
    </div>
  );
}