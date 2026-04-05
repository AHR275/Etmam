import {
  getDashboardCategories,
  createDashboardCategory,
  createDashboardSubTask,
  createDashboardTask,
  getDashboardTaskById,
  getPlanCategoriesForMutem,
  createPlanCategoryEntity,
  createPlanTaskEntity,
  createPlanSubTaskEntity,
  getPlanTaskByIdForMutem,
  createPlanNoteEntity,
} from "./DBFunctions.service.js";
import { touchPlan } from "../../helpers/plans.helper.js";

function mapHydratedDashboardTask(task, subTasks = []) {
  return {
    ...task,
    completedDates: [],
    subTasks: subTasks.map((subTask) => ({
      ...subTask,
      completedDates: [],
    })),
    attachments: [],
  };
}

function mapHydratedPlanTask(task, subTasks = []) {
  return {
    ...task,
    completedDates: [],
    subTasks: subTasks.map((subTask) => ({
      ...subTask,
      task_id: subTask.plan_task_id ?? task.id,
      completedDates: [],
    })),
    attachments: [],
  };
}

export async function persistMutemEntities({
  client,
  userId,
  scope = "dashboard",
  planId = null,
  categories,
  tasks,
  notes,
}) {
  const createdCategories = [];
  const createdTasks = [];
  const createdNotes = [];

  await client.query("BEGIN");

  try {
    const categoryMap = new Map();
    const existingCategories =
      scope === "plan"
        ? await getPlanCategoriesForMutem(client, planId)
        : await getDashboardCategories(client, userId);

    for (const existing of existingCategories) {
      categoryMap.set(existing.name.toLowerCase(), existing);
    }

    for (const category of categories) {
      const key = category.name.toLowerCase();

      if (!categoryMap.has(key)) {
        const created =
          scope === "plan"
            ? await createPlanCategoryEntity(client, {
                planId,
                name: category.name,
                color: category.color,
              })
            : await createDashboardCategory(client, {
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

      if (scope === "plan") {
        const createdTask = await createPlanTaskEntity(client, {
          planId,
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

        const createdSubTasks = [];
        for (const subTask of task.sub_tasks) {
          const createdSubTask = await createPlanSubTaskEntity(client, {
            taskId: createdTask.id,
            name: subTask.name,
          });
          createdSubTasks.push(createdSubTask);
        }

        const hydratedTask = await getPlanTaskByIdForMutem(client, createdTask.id);
        createdTasks.push(mapHydratedPlanTask(hydratedTask || createdTask, createdSubTasks));
      } else {
        const createdTask = await createDashboardTask(client, {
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

        const createdSubTasks = [];
        for (const subTask of task.sub_tasks) {
          const createdSubTask = await createDashboardSubTask(client, {
            taskId: createdTask.id,
            name: subTask.name,
          });
          createdSubTasks.push(createdSubTask);
        }

        const hydratedTask = await getDashboardTaskById(client, createdTask.id);
        createdTasks.push(
          mapHydratedDashboardTask(hydratedTask || createdTask, createdSubTasks)
        );
      }
    }

    if (scope === "plan") {
      for (const note of notes) {
        const content = String(note?.content || "").trim();
        const title = String(note?.title || "").trim();

        if (!content) continue;

        const createdNote = await createPlanNoteEntity(client, {
          planId,
          title,
          content,
        });

        createdNotes.push(createdNote);
      }
    }

    if (scope === "plan" && (createdCategories.length || createdTasks.length || createdNotes.length)) {
      await touchPlan(client, planId);
    }

    await client.query("COMMIT");

    return {
      createdCategories,
      createdTasks,
      createdNotes,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  }
}
