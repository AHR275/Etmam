import pool from "./db.js";

function normalizeName(s = "") {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

function isValidDateOnly(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isValidTime(value) {
  return /^\d{2}:\d{2}(:\d{2})?$/.test(value);
}

function isValidIsoDateTime(value) {
  return !Number.isNaN(new Date(value).getTime());
}

function validateTaskInput(task) {
  if (!task.title || typeof task.title !== "string") {
    throw new Error("Each task must include a title.");
  }

  if (!["one_time", "recurring"].includes(task.type)) {
    throw new Error(`Invalid task type for "${task.title}".`);
  }

  if (task.difficulty && !["easy", "medium", "hard"].includes(task.difficulty)) {
    throw new Error(`Invalid difficulty for "${task.title}".`);
  }

  if (task.importance && !["low", "medium", "high"].includes(task.importance)) {
    throw new Error(`Invalid importance for "${task.title}".`);
  }

  if (task.type === "one_time") {
    if (!task.due_at) {
      throw new Error(`One-time task "${task.title}" requires due_at.`);
    }
    if (!isValidIsoDateTime(task.due_at)) {
      throw new Error(`Invalid due_at for "${task.title}".`);
    }
  }

  if (task.type === "recurring") {
    if (!task.recurrence_frequency) {
      throw new Error(`Recurring task "${task.title}" requires recurrence_frequency.`);
    }

    if (!["daily", "weekly", "monthly", "yearly"].includes(task.recurrence_frequency)) {
      throw new Error(`Invalid recurrence_frequency for "${task.title}".`);
    }

    const interval = task.recurrence_interval ?? 1;
    if (!Number.isInteger(interval) || interval < 1) {
      throw new Error(`recurrence_interval must be >= 1 for "${task.title}".`);
    }

    if (task.recurrence_by_weekday) {
      if (
        !Array.isArray(task.recurrence_by_weekday) ||
        task.recurrence_by_weekday.length < 1 ||
        task.recurrence_by_weekday.some(
          (n) => !Number.isInteger(n) || n < 1 || n > 7
        )
      ) {
        throw new Error(`Invalid recurrence_by_weekday for "${task.title}".`);
      }
    }

    if (task.recurrence_by_monthday) {
      if (
        !Array.isArray(task.recurrence_by_monthday) ||
        task.recurrence_by_monthday.length < 1 ||
        task.recurrence_by_monthday.some(
          (n) => !Number.isInteger(n) || n < 1 || n > 31
        )
      ) {
        throw new Error(`Invalid recurrence_by_monthday for "${task.title}".`);
      }
    }
  }

  if (task.time_of_day && !isValidTime(task.time_of_day)) {
    throw new Error(`Invalid time_of_day for "${task.title}".`);
  }

  for (const key of [
    "recurrence_start_date",
    "recurrence_end_date",
    "recurrence_anchor_date",
  ]) {
    if (task[key] && !isValidDateOnly(task[key])) {
      throw new Error(`Invalid ${key} for "${task.title}".`);
    }
  }

  if (task.reminder_enabled === true) {
    if (
      task.reminder_before_minutes == null ||
      !Number.isInteger(task.reminder_before_minutes) ||
      task.reminder_before_minutes < 0
    ) {
      throw new Error(
        `reminder_before_minutes must be >= 0 when reminder_enabled is true for "${task.title}".`
      );
    }
  }

  if (task.subtasks != null) {
    if (!Array.isArray(task.subtasks)) {
      throw new Error(`subtasks must be an array for "${task.title}".`);
    }

    for (const subtask of task.subtasks) {
      if (!subtask?.title || typeof subtask.title !== "string") {
        throw new Error(`Each subtask must include a title for "${task.title}".`);
      }
    }
  }
}

export async function getUserCategories(userId) {
  const { rows } = await pool.query(
    `
    SELECT id, name, color
    FROM categories
    WHERE user_id = $1
    ORDER BY name ASC
    `,
    [userId]
  );

  return rows;
}

async function findOrCreateCategory(client, userId, name, color) {
  if (!name || !name.trim()) return null;

  const cleanedName = name.trim();

  const existing = await client.query(
    `
    SELECT id, name, color
    FROM categories
    WHERE user_id = $1 AND LOWER(name) = LOWER($2)
    LIMIT 1
    `,
    [userId, cleanedName]
  );

  if (existing.rows.length) {
    return existing.rows[0];
  }

  const safeColor = color || "#6B7280";

  const created = await client.query(
    `
    INSERT INTO categories (user_id, name, color)
    VALUES ($1, $2, $3)
    RETURNING id, name, color
    `,
    [userId, cleanedName, safeColor]
  );

  return created.rows[0];
}

async function createSubtasks(client, taskId, subtasks = []) {
  for (const rawSubtask of subtasks) {
    const title = rawSubtask.title?.trim();
    const description = rawSubtask.description?.trim() || "";

    if (!title) continue;

    await client.query(
      `
      INSERT INTO sub_tasks (task_id, title, description)
      VALUES ($1, $2, $3)
      `,
      [taskId, title, description]
    );
  }
}

export async function createTasksForUser(userId, tasks) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const created = [];

    for (const rawTask of tasks) {
      const task = {
        title: rawTask.title?.trim(),
        description: rawTask.description?.trim() || null,
        difficulty: rawTask.difficulty || "easy",
        importance: rawTask.importance || "medium",
        status: "active",
        type: rawTask.type,
        due_at: rawTask.due_at || null,
        time_of_day: rawTask.time_of_day || null,
        recurrence_frequency: rawTask.recurrence_frequency || null,
        recurrence_interval: rawTask.recurrence_interval ?? 1,
        recurrence_by_weekday: rawTask.recurrence_by_weekday || null,
        recurrence_start_date: rawTask.recurrence_start_date || null,
        recurrence_end_date: rawTask.recurrence_end_date || null,
        recurrence_count: rawTask.recurrence_count ?? null,
        recurrence_anchor_date: rawTask.recurrence_anchor_date || null,
        recurrence_by_monthday: rawTask.recurrence_by_monthday || null,
        pinned: rawTask.pinned ?? false,
        position: rawTask.position ?? 0,
        reminder_enabled: rawTask.reminder_enabled ?? false,
        reminder_before_minutes: rawTask.reminder_before_minutes ?? null,
        category_name: rawTask.category_name?.trim() || null,
        category_color: rawTask.category_color || "#6B7280",
        subtasks: Array.isArray(rawTask.subtasks) ? rawTask.subtasks : [],
      };

      validateTaskInput(task);

      let categoryId = null;
      console.log("DEBUG rawTask.category_name:", rawTask.category_name);
console.log("DEBUG typeof rawTask.category_name:", typeof rawTask.category_name);
console.log("DEBUG rawTask.category_color:", rawTask.category_color);

      if (task.category_name) {
        const category = await findOrCreateCategory(
          client,
          userId,
          task.category_name,
          task.category_color
        );

        categoryId = category?.id || null;
      }

    

//   throw new Error(`Invalid categoryId before insert: ${JSON.stringify(categoryId)}`);


      const insertResult = await client.query(
        `
        INSERT INTO tasks (
          user_id,
          category_id,
          title,
          description,
          difficulty,
          importance,
          status,
          type,
          due_at,
          time_of_day,
          recurrence_frequency,
          recurrence_interval,
          recurrence_by_weekday,
          recurrence_start_date,
          recurrence_end_date,
          recurrence_count,
          recurrence_anchor_date,
          recurrence_by_monthday,
          pinned,
          position,
          reminder_enabled,
          reminder_before_minutes
        )
        VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
          $11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22
        )
        RETURNING
          id,
          category_id,
          title,
          description,
          difficulty,
          importance,
          status,
          type,
          due_at,
          time_of_day,
          recurrence_frequency,
          recurrence_interval,
          recurrence_by_weekday,
          recurrence_start_date,
          recurrence_end_date,
          recurrence_count,
          recurrence_anchor_date,
          recurrence_by_monthday,
          pinned,
          position,
          reminder_enabled,
          reminder_before_minutes,
          created_at,
          updated_at
        `,
        [
          userId,
          categoryId,
          task.title,
          task.description,
          task.difficulty,
          task.importance,
          task.status,
          task.type,
          task.due_at,
          task.time_of_day,
          task.recurrence_frequency,
          task.recurrence_interval,
          task.recurrence_by_weekday,
          task.recurrence_start_date,
          task.recurrence_end_date,
          task.recurrence_count,
          task.recurrence_anchor_date,
          task.recurrence_by_monthday,
          task.pinned,
          task.position,
          task.reminder_enabled,
          task.reminder_before_minutes,
        ]
      );

      const createdTask = insertResult.rows[0];

      if (task.subtasks.length) {
        await createSubtasks(client, createdTask.id, task.subtasks);
      }

      created.push(createdTask);
    }

    await client.query("COMMIT");
    return created;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}