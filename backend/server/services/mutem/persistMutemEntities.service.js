import { getUserCategories,createCategory, createSubTask,createTask, getTaskById } from "./DBFunctions.service.js";
export async function persistMutemEntities({ client, userId, categories, tasks }) {
  const createdCategories = [];
  const createdTasks = [];

  await client.query("BEGIN");

  try {
    const categoryMap = new Map();

    const existingCategories = await getUserCategories(client, userId);

    for (const existing of existingCategories) {
      categoryMap.set(existing.name.toLowerCase(), existing);
    }

    for (const category of categories) {
      const key = category.name.toLowerCase();

      if (!categoryMap.has(key)) {
        const created = await createCategory(client, {
          userId,
          name: category.name,
          color: category.color,
        });

        categoryMap.set(key, created);
        createdCategories.push(created);
      }
    }

    for (const task of tasks) {
      let categoryId = null;

      if (task.category_name) {
        const found = categoryMap.get(task.category_name.toLowerCase());
        if (found) categoryId = found.id;
      }
  const createdTask = await createTask(client, {
    userId,
    categoryId,
    name: task.name,
    description: task.description,
    importance: task.importance,
    difficulty: task.difficulty,
    type: task.type,
    dueAt: task.due_at,
    reminderEnabled: task.reminder_enabled,
    reminderBeforeMinutes: task.reminder_before_minutes,
    recurrenceFrequency: task.recurrence_frequency,
    recurrenceInterval: task.recurrence_interval,
    recurrenceByWeekday: task.recurrence_by_weekday,
    recurrenceByMonthday: task.recurrence_by_monthday,
  });

      for (const subTask of task.sub_tasks) {
        await createSubTask(client, {
          taskId: createdTask.id,
          name: subTask.name,
        });
      }

      const hydratedTask = await getTaskById(client, createdTask.id);
      createdTasks.push(hydratedTask || createdTask);
    }

    await client.query("COMMIT");

    return {
      createdCategories,
      createdTasks,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  }
}

