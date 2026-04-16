import { SERVER_URL } from "./config";

export async function getCategories(user_id) {
  try {
    const res = await fetch(`${SERVER_URL}/categories`, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      return [{ id: "default-work", name: "Work", color: "#ffac58" }];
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

export async function getTasks() {
  try {
    const res = await fetch(`${SERVER_URL}/tasks`, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      return [
        {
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
        },
      ];
    }

    if (!res.ok) {
      console.error("getTasks failed:", res.status, await res.text());
      return [];
    }

    const tasks = await res.json();
    if (!Array.isArray(tasks)) return [];

    return tasks.map((task) => ({
      ...task,
      completedDates: Array.isArray(task.completedDates) ? task.completedDates : [],
      latestStatus: task.latestStatus || { status: "waiting", status_date: null, changed_at: null },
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
    }));
  } catch (error) {
    console.error(error.message);
    return [];
  }
}

export async function getDailyEvaluation(user_id, from, to) {
  try {
    const res = await fetch(`${SERVER_URL}/evaluations/daily?from=${from}&to=${to}`, {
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
    if (!Array.isArray(dailyEvaluation)) return [];

    return dailyEvaluation;
  } catch (error) {
    console.error(error.message);
    return [];
  }
}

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
    if (!Array.isArray(categoryEvaluation)) return [];

    return categoryEvaluation;
  } catch (error) {
    console.error(error.message);
    return [];
  }
}

export async function updateUserData({ timezone, username }) {
  const body = { timezone };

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
