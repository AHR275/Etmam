export function parseMutemResponse(rawText, { scope = "dashboard" } = {}) {
  let raw;

  try {
    raw = JSON.parse(rawText);
  } catch {
    throw new Error("Mutem returned invalid JSON");
  }

  const allowedModes = new Set(["needs_info", "advice", "tasks_created", "mixed"]);
  let mode = allowedModes.has(raw?.mode) ? raw.mode : "advice";

  const message =
    typeof raw?.message === "string" && raw.message.trim()
      ? raw.message.trim()
      : "I’m here and ready to help.";

  const suggestions = Array.isArray(raw?.suggestions)
    ? raw.suggestions
        .filter((item) => typeof item === "string" && item.trim())
        .map((item) => item.trim())
        .slice(0, 5)
    : [];

  const insight =
    raw?.insight &&
    typeof raw.insight.title === "string" &&
    typeof raw.insight.text === "string"
      ? {
          title: raw.insight.title.trim(),
          text: raw.insight.text.trim(),
        }
      : { title: "", text: "" };

  const categories = Array.isArray(raw?.create?.categories)
    ? raw.create.categories
        .slice(0, 4)
        .map((cat) => ({
          name: String(cat?.name || "").trim(),
          color:
            typeof cat?.color === "string" && cat.color.trim()
              ? cat.color.trim()
              : null,
        }))
        .filter((cat) => cat.name)
    : [];

  const tasks = (Array.isArray(raw?.create?.tasks) ? raw.create.tasks : [])
    .slice(0, 8)
    .map(normalizeTask)
    .filter(Boolean);

  const notes =
    scope === "plan" && Array.isArray(raw?.create?.notes)
      ? raw.create.notes
          .slice(0, 5)
          .map((note) => ({
            title:
              typeof note?.title === "string" && note.title.trim()
                ? note.title.trim()
                : "",
            content:
              typeof note?.content === "string" && note.content.trim()
                ? note.content.trim()
                : "",
          }))
          .filter((note) => note.content)
      : [];

  if ((mode === "tasks_created" || mode === "mixed") && tasks.length === 0 && notes.length === 0) {
    mode = "advice";
  }

  return {
    mode,
    message,
    suggestions,
    insight,
    categories,
    tasks,
    notes,
  };
}

function normalizeTask(task) {
  const type = task?.type === "recurring" ? "recurring" : "one_time";
  const dueAt = normalizeDueAt(task?.due_at);

  const recurrenceFrequency =
    typeof task?.recurrence_frequency === "string" && task.recurrence_frequency.trim()
      ? task.recurrence_frequency.trim()
      : null;

  const recurrenceInterval =
    Number.isInteger(task?.recurrence_interval) && task.recurrence_interval >= 1
      ? task.recurrence_interval
      : 1;

  const recurrenceByWeekday = Array.isArray(task?.recurrence_by_weekday)
    ? task.recurrence_by_weekday
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 7)
        .slice(0, 7)
    : [];

  const recurrenceByMonthday = Array.isArray(task?.recurrence_by_monthday)
    ? task.recurrence_by_monthday
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 31)
        .slice(0, 31)
    : [];

  const reminderEnabled = Boolean(task?.reminder_enabled);
  const reminderBeforeMinutes =
    reminderEnabled &&
    Number.isInteger(task?.reminder_before_minutes) &&
    task.reminder_before_minutes >= 0
      ? task.reminder_before_minutes
      : null;

  const normalized = {
    name: String(task?.name || "").trim(),
    description:
      typeof task?.description === "string" && task.description.trim()
        ? task.description.trim()
        : null,
    category_name:
      typeof task?.category_name === "string" && task.category_name.trim()
        ? task.category_name.trim()
        : null,
    category_color:
      typeof task?.category_color === "string" && task.category_color.trim()
        ? task.category_color.trim()
        : null,
    importance: ["low", "medium", "high"].includes(task?.importance)
      ? task.importance
      : "medium",
    difficulty: ["easy", "medium", "hard"].includes(task?.difficulty)
      ? task.difficulty
      : "medium",
    type,
    due_at: dueAt,
    reminder_enabled: reminderEnabled,
    reminder_before_minutes: reminderBeforeMinutes,
    recurrence_frequency: recurrenceFrequency,
    recurrence_interval: recurrenceInterval,
    recurrence_by_weekday: recurrenceByWeekday,
    recurrence_by_monthday: recurrenceByMonthday,
    sub_tasks: Array.isArray(task?.sub_tasks)
      ? task.sub_tasks
          .slice(0, 6)
          .map((sub) => ({
            name: String(sub?.name || "").trim(),
          }))
          .filter((sub) => sub.name)
      : [],
  };

  if (!normalized.name) return null;
  if (normalized.type === "one_time" && !normalized.due_at) return null;
  if (normalized.type === "recurring" && !normalized.recurrence_frequency) return null;

  return normalized;
}

function normalizeDueAt(value) {
  if (!value) return null;
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString();
}
