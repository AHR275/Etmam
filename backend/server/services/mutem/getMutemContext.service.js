import { getTodayYmdInTimezone } from "../../helpers/mutem.helper.js";
import { getUserCategories,getUserInfo ,getUserTasks,getRecentDailyEvaluation} from "./DBFunctions.service.js";
import { isTaskForToday, isTaskOverdue, isCompletedOnDate } from "../../helpers/mutem.helper.js";

export async function getMutemContext({ client, userId, timezone }) {
  const userInfo = await getUserInfo(client, userId);
  const categories = await getUserCategories(client, userId);
  const tasks = await getUserTasks(client, userId);
  const dailyEvaluation = await getRecentDailyEvaluation(client, userId);

  const todayYmd = getTodayYmdInTimezone(timezone);

  const todayTasks = tasks.filter((task) => isTaskForToday(task, todayYmd, timezone));
  const completedToday = todayTasks.filter((task) =>
    isCompletedOnDate(task, todayYmd, timezone)
  );

  const overdueTasks = tasks.filter((task) => isTaskOverdue(task, todayYmd, timezone));
  const highPriorityOpenTasks = tasks.filter((task) => {
    return task.importance === "high" && !isCompletedOnDate(task, todayYmd, timezone);
  });

  const recentTasks = tasks
    .slice(0, 12)
    .map((task) => ({
      id: task.id,
      name: task.name,
      description: task.description || null,
      importance: task.importance || null,
      due_at: task.due_at || null,
      category_name: task.category_name || null,
      type: task.type || null,
    }));

  const lastEvaluation = dailyEvaluation[0] || null;

  return {
    user: {
      id: userId,
      name: userInfo?.name || userInfo?.username || "User",
      username: userInfo?.username || null,
      timezone,
      streak_current: userInfo?.streak_current || 0,
      streak_best: userInfo?.streak_best || 0,
    },
    stats: {
      today_tasks_count: todayTasks.length,
      completed_today_count: completedToday.length,
      overdue_tasks_count: overdueTasks.length,
      high_priority_open_count: highPriorityOpenTasks.length,
    },
    categories: categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      color: cat.color || null,
    })),
    recent_tasks: recentTasks,
    daily_evaluation: {
      last_score:
        lastEvaluation?.score ??
        lastEvaluation?.evaluation_score ??
        lastEvaluation?.value ??
        null,
    },
  };
}