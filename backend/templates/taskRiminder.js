const escapeHtml = (v = "") =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

export function renderTaskReminderHtml({
  username,
  taskTitle,
  taskDescription,
  dueAt,
  categoryName,
  importance,
  difficulty,
  openAppUrl,
}) {
  const vars = {
    username,
    taskTitle,
    taskDescription: taskDescription || "",
    dueAt,
    categoryName: categoryName || "—",
    importance: importance ?? "—",
    difficulty: difficulty ?? "—",
    openAppUrl,
    year: new Date().getFullYear(),
  };

  return TaskRiminderHtml.replace(/{{\s*([\w]+)\s*}}/g, (_, key) =>
    key === "openAppUrl" ? String(vars[key] ?? "") : escapeHtml(vars[key] ?? "")
  );
}