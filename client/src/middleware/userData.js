import { SERVER_URL } from "./config";
import { getCache, setCache, deleteCacheByPrefix } from "./cache";

// Constants for default data (for fallback cases)
const DEFAULT_CATEGORY = {
  id: "default-work",
  name: "Work",
  color: "#ffac58",
};

const DEFAULT_TASK = {
  id: "1",
  title: "Morning Meditation",
  description: "Meditate for 10 minutes to start the day mindfully",
  difficulty: "easy",
  importance: "high",
  category: "health",
  scheduleType: "daily",
  dueTime: "07:00",
  recurrence: { pattern: "daily" },
  reminder: { enabled: true, beforeMinutes: 15 },
  completed: false,
  completedDates: [],
  latestStatus: { status: "waiting", status_date: null, changed_at: null },
  statusHistory: [],
  subTasks: [],
  attachments: [],
};

// Utility to normalize task data (helps avoid empty or broken data)
function normalizeTask(task) {
  return {
    ...task,
    completedDates: Array.isArray(task.completedDates) ? task.completedDates : [],
    latestStatus: task.latestStatus || {
      status: "waiting",
      status_date: null,
      changed_at: null,
    },
    statusHistory: Array.isArray(task.statusHistory) ? task.statusHistory : [],
    subTasks: Array.isArray(task.subTasks)
      ? task.subTasks.map((subTask) => ({
          ...subTask,
          completedDates: Array.isArray(subTask.completedDates)
            ? subTask.completedDates
            : [],
        }))
      : [],
    attachments: Array.isArray(task.attachments) ? task.attachments : [],
  };
}

// Normalize multiple tasks
function normalizeTasks(tasks) {
  if (!Array.isArray(tasks)) return [];
  return tasks.map(normalizeTask);
}

// Clear dashboard bootstrap cache by prefix
export function clearDashboardBootstrapCache() {
  deleteCacheByPrefix("dashboard:bootstrap:");
}

// Fetch dashboard bootstrap data with cache
export async function getDashboardBootstrap({ from, to, force = false } = {}) {
  const cacheKey = `dashboard:bootstrap:${from || ""}:${to || ""}`;

  if (!force) {
    const cached = getCache(cacheKey);
    if (cached) return cached;
  }

  try {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);

    const queryString = params.toString();
    const url = queryString
      ? `${SERVER_URL}/dashboard/bootstrap?${queryString}`
      : `${SERVER_URL}/dashboard/bootstrap`;

    const res = await fetch(url, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      return {
        ok: false,
        categories: [DEFAULT_CATEGORY],
        tasks: [DEFAULT_TASK],
        evaluations: {
          daily: [],
          category: [],
        },
      };
    }

    if (!res.ok) {
      console.error("getDashboardBootstrap failed:", res.status, await res.text());
      return {
        ok: false,
        categories: [],
        tasks: [],
        evaluations: {
          daily: [],
          category: [],
        },
      };
    }

    const data = await res.json();

    console.log("dashboard data : ", data.tasks );

    const normalized = {
      ok: Boolean(data.ok),
      categories: Array.isArray(data.categories) ? data.categories : [],
      tasks: normalizeTasks(data.tasks),
      evaluations: {
        daily: Array.isArray(data.evaluations?.daily)
          ? data.evaluations.daily
          : [],
        category: Array.isArray(data.evaluations?.category)
          ? data.evaluations.category
          : [],
      },
      notifications: Array.isArray(data.notifications) ? data.notifications : [],

    };

    // Cache dashboard data for 15 seconds
    setCache(cacheKey, normalized, 15_000);

    return normalized;
  } catch (error) {
    console.error(error.message);

    return {
      ok: false,
      categories: [],
      tasks: [],
      evaluations: {
        daily: [],
        category: [],
      },
    };
  }
}

// Fetch categories data with cache handling
export async function getCategories() {
  try {
    const res = await fetch(`${SERVER_URL}/categories`, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      return [DEFAULT_CATEGORY];
    }

    if (!res.ok) {
      console.error("getCategories failed:", res.status, await res.text());
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error(error.message);
    return [];
  }
}

// Fetch tasks data with cache handling
export async function getTasks() {
  try {
    const res = await fetch(`${SERVER_URL}/tasks`, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      return [DEFAULT_TASK];
    }

    if (!res.ok) {
      console.error("getTasks failed:", res.status, await res.text());
      return [];
    }

    const tasks = await res.json();

    return normalizeTasks(tasks);
  } catch (error) {
    console.error(error.message);
    return [];
  }
}

// Fetch daily evaluation data
export async function getDailyEvaluation(from, to) {
  try {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);

    const res = await fetch(`${SERVER_URL}/evaluations/daily?${params}`, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      return [];
    }

    if (!res.ok) {
      console.error("get daily evaluation failed:", res.status, await res.text());
      return [];
    }

    const dailyEvaluation = await res.json();
    return Array.isArray(dailyEvaluation) ? dailyEvaluation : [];
  } catch (error) {
    console.error(error.message);
    return [];
  }
}

// Fetch category evaluation data
export async function getCategoryEvaluation() {
  try {
    const res = await fetch(`${SERVER_URL}/evaluations/category`, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      return [];
    }

    if (!res.ok) {
      console.error("get category evaluation failed:", res.status, await res.text());
      return [];
    }

    const categoryEvaluation = await res.json();
    return Array.isArray(categoryEvaluation) ? categoryEvaluation : [];
  } catch (error) {
    console.error(error.message);
    return [];
  }
}


export async function getNotifications() {

  try {

    const res = await fetch(
      `${SERVER_URL}/notifications`,
      {
        credentials:"include"
      }
    );


    const data = await res.json();


    if(!res.ok){
      throw new Error(
        data?.message || "Failed"
      );
    }


    return data.notifications ?? [];


  }catch(error){

    console.error(error);

    return [];

  }

}
// Update user data
export async function updateUserData({ timezone, username }) {
  const body = {
    timezone,
    username,
  };

  try {
    const res = await fetch(`${SERVER_URL}/users/data`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`HTTP ${res.status}: ${text}`);
    }

    return await res.json();
  } catch (error) {
    console.error(error.message);
    throw error;
  }
}

