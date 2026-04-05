import {
  getTodayYmdInTimezone,
  isTaskForToday,
  isTaskOverdue,
  isCompletedOnDate,
} from "../../helpers/mutem.helper.js";
import {
  getUserInfo,
  getDashboardCategories,
  getDashboardTasks,
  getRecentDailyEvaluation,
  getOwnedPlanForMutem,
  getPlanCategoriesForMutem,
  getPlanTasksForMutem,
  getPlanNotesForMutem,
} from "./DBFunctions.service.js";

export async function getMutemContext({
  client,
  userId,
  timezone,
  scope = "dashboard",
  planId = null,
}) {
  const userInfo = await getUserInfo(client, userId);
  const todayYmd = getTodayYmdInTimezone(timezone);

  if (scope === "plan") {
    const plan = await getOwnedPlanForMutem(client, userId, planId);
    if (!plan) {
      throw new Error("Plan not found");
    }

    const [categories, tasks, notes] = await Promise.all([
      getPlanCategoriesForMutem(client, planId),
      getPlanTasksForMutem(client, planId),
      getPlanNotesForMutem(client, planId),
    ]);

    const todayTasks = tasks.filter((task) => isTaskForToday(task, todayYmd, timezone));
    const completedToday = todayTasks.filter((task) =>
      isCompletedOnDate(task, todayYmd, timezone)
    );
    const overdueTasks = tasks.filter((task) => isTaskOverdue(task, todayYmd, timezone));

    return {
      scope: "plan",
      user: {
        id: userId,
        name: userInfo?.name || userInfo?.username || "User",
        username: userInfo?.username || null,
        timezone,
      },
      workspace: {
        id: plan.id,
        title: plan.title,
        description: plan.description || "",
        type: "plan",
        status: plan.status || null,
      },
      permissions: {
        can_create_categories: true,
        can_create_tasks: true,
        can_create_notes: true,
      },
      stats: {
        tasks_count: tasks.length,
        today_tasks_count: todayTasks.length,
        completed_today_count: completedToday.length,
        overdue_tasks_count: overdueTasks.length,
        notes_count: notes.length,
      },
      categories: categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        color: cat.color || null,
      })),
      recent_tasks: tasks.slice(0, 12).map((task) => ({
        id: task.id,
        name: task.title,
        description: task.description || null,
        importance: task.importance || null,
        due_at: task.due_at || null,
        category_name: task.category_name || null,
        type: task.type || null,
        is_applied: task.is_applied || false,
      })),
      recent_notes: notes.slice(0, 8).map((note) => ({
        id: note.id,
        title: note.title || "",
        content: note.content || "",
      })),
      daily_evaluation: null,
    };
  }

  const [categories, tasks, dailyEvaluation] = await Promise.all([
    getDashboardCategories(client, userId),
    getDashboardTasks(client, userId),
    getRecentDailyEvaluation(client, userId),
  ]);

  const todayTasks = tasks.filter((task) => isTaskForToday(task, todayYmd, timezone));
  const completedToday = todayTasks.filter((task) =>
    isCompletedOnDate(task, todayYmd, timezone)
  );
  const overdueTasks = tasks.filter((task) => isTaskOverdue(task, todayYmd, timezone));
  const highPriorityOpenTasks = tasks.filter(
    (task) => task.importance === "high" && !isCompletedOnDate(task, todayYmd, timezone)
  );
  const lastEvaluation = dailyEvaluation[0] || null;

  return {
    scope: "dashboard",
    user: {
      id: userId,
      name: userInfo?.name || userInfo?.username || "User",
      username: userInfo?.username || null,
      timezone,
      streak_current: userInfo?.streak_current || 0,
      streak_best: userInfo?.streak_best || 0,
    },
    workspace: {
      type: "dashboard",
      title: "Dashboard",
      description: "Main task workspace",
    },
    permissions: {
      can_create_categories: true,
      can_create_tasks: true,
      can_create_notes: false,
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
    recent_tasks: tasks.slice(0, 12).map((task) => ({
      id: task.id,
      name: task.title,
      description: task.description || null,
      importance: task.importance || null,
      due_at: task.due_at || null,
      category_name: task.category_name || null,
      type: task.type || null,
    })),
    recent_notes: [],
    daily_evaluation: {
      last_score:
        lastEvaluation?.score ??
        lastEvaluation?.evaluation_score ??
        lastEvaluation?.value ??
        null,
    },
  };
}
