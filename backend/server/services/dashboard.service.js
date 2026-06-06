import { getTasksForUser } from "./task.service.js";
import { getCategoriesByUser } from "./categories.service.js";
import { getNotificationsByUser } from "./notifications.service.js";
import {
  getDailyEvaluationByUser,
  getCategoryEvaluationByUser,
} from "./evaluations.service.js";


export async function getDashboardBootstrapData({ userId, from, to }) {
  const [
    tasks,
    categories,
    dailyEvaluation,
    categoryEvaluation,
    notifications
  ] = await Promise.all([
    getTasksForUser({ userId }),
    getCategoriesByUser(userId),
    getDailyEvaluationByUser({ userId, from, to }),
    getCategoryEvaluationByUser(userId),
    getNotificationsByUser(userId)
  ]);
  // console.log("notifians : " , notifications);
  return {
    tasks,
    categories,
    evaluations: {
      daily: dailyEvaluation,
      category: categoryEvaluation,
    },
    notifications
  };
}