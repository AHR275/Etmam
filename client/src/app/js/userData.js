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
    return Array.isArray(data) ? data : []; // ✅ always array
  } catch (error) {
    console.error(error.message);
    return [];
  }
}


export async function getTasks(user_id) {
  try {
    const res = await fetch(`${SERVER_URL}/tasks/`, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      return [{      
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
      completedDates: [],}];
    }

    if (!res.ok) {
      console.error("getCategories failed:", res.status, await res.text());
      return [];
    }

    const tasks = await res.json();
    if (!Array.isArray(tasks)) return [];

    const tasksWithCompletions = await Promise.all(
      tasks.map(async (task) => {
        const r = await fetch(`${SERVER_URL}/tasks/${task.id}/completions`, {
          method: "GET",
          credentials: "include",
        });

        if (!r.ok) return { ...task, completedDates: [] };

        const data = await r.json();
        return { ...task, completedDates: data.completions ?? [] };
      })
    );
    return tasksWithCompletions// ✅ always array
  } catch (error) {
    console.error(error.message);
    return [];
  }
}


export async function getDailyEvaluation(user_id,from,to) {
  const body= {from,to}
  try {
    const res = await fetch(`${SERVER_URL}/evaluations/daily/${from}/${to}`, {
      method: "GET",
      credentials: "include",
      // body: JSON.stringify(body)
    });

    if (res.status === 401) {
      return [];
    }

    if (!res.ok) {
      console.error("get daily evaluation  failed:", res.status, await res.text());
      return [];
    }

    const dailyEvaluation = await res.json();
    if (!Array.isArray(dailyEvaluation)) return [];


    return dailyEvaluation// ✅ always array
  } catch (error) {
    console.error(error.message);
    return [];
  }
}
export async function getCategoryEvaluation() {
  // const body= {from,to}
  try {
    const res = await fetch(`${SERVER_URL}/evaluations/category`, {
      method: "GET",
      credentials: "include",
      // body: JSON.stringify(body)
    });

    if (res.status === 401) {
      return [];
    }

    if (!res.ok) {
      console.error("get category evaluation  failed:", res.status, await res.text());
      return [];
    }

    const categoryEvaluation = await res.json();
    if (!Array.isArray(categoryEvaluation)) return [];


    return categoryEvaluation// ✅ always array
  } catch (error) {
    console.error(error.message);
    return [];
  }
}

export async function updateUserData({ timezone, username }) {
  console.log(timezone);
  const body = {timezone};
  try {
    const res = await fetch(`${SERVER_URL}/users/data`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ),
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
