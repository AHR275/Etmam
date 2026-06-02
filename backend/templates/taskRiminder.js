// taskReminderEmail.js

const escapeHtml = (v = "") =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

// ✅ Make sure the template constant name matches exactly what you use later
export const TaskReminderHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Task Reminder</title>
  </head>

  <body style="margin:0;padding-top:30px;padding-bottm:30px;height:fit-content;background:#0b1220;color:#e5e7eb;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b1220;padding:28px 0;">
      <tr>
        <td align="center" style="padding:0 14px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
            style="max-width:640px;background:#0f172a;border:1px solid #243047;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.35);">

            <tr>
              <td style="padding:18px 22px;background:linear-gradient(90deg,#2563eb,#7c3aed);">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="left" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:18px;font-weight:900;color:#ffffff;">
                      Etmam
                    </td>
                    <td align="right" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:12px;font-weight:700;color:rgba(255,255,255,.9);">
                      Task reminder
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td style="padding:24px 22px 10px 22px;">
                <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:18px;font-weight:800;color:#f8fafc;">
                  Hi {{username}},
                </div>
                <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:14px;line-height:1.65;color:#cbd5e1;margin-top:8px;">
                  Just a friendly reminder about this task:
                </div>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;background:#0b1220;border:1px solid #243047;border-radius:16px;">
                  <tr>
                    <td style="padding:16px 16px 8px 16px;">
                      <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:16px;font-weight:900;color:#f8fafc;">
                        {{taskTitle}}
                      </div>

                      <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:13px;line-height:1.55;color:#94a3b8;margin-top:6px;">
                        {{taskDescription}}
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:0 16px 16px 16px;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #243047;margin-top:10px;">
                        <tr>
                          <td style="padding:12px 0 0 0;" align="left" valign="top">
                            <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:12px;color:#94a3b8;">
                              Due
                            </div>
                            <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:14px;font-weight:800;color:#f8fafc;margin-top:3px;">
                              {{dueAt}}
                            </div>
                          </td>

                          <td style="padding:12px 0 0 0;" align="right" valign="top">
                            <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:12px;color:#94a3b8;">
                              Category
                            </div>
                            <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:14px;font-weight:800;color:#f8fafc;margin-top:3px;">
                              {{categoryName}}
                            </div>
                          </td>
                        </tr>
                      </table>

                      <div style="margin-top:12px;">
                        <span style="display:inline-block;background:#22c55e;color:#052e16;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:12px;font-weight:900;padding:6px 10px;border-radius:999px;margin-right:8px;">
                          Importance: {{importance}}
                        </span>
                        <span style="display:inline-block;background:#38bdf8;color:#062338;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:12px;font-weight:900;padding:6px 10px;border-radius:999px;">
                          Difficulty: {{difficulty}}
                        </span>
                      </div>
                    </td>
                  </tr>
                </table>

                <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:18px;">
                  <tr>
                    <td align="center" bgcolor="#22c55e" style="border-radius:14px;">
                      <a href="{{openAppUrl}}"
                        style="display:inline-block;padding:12px 18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:14px;font-weight:900;color:#052e16;text-decoration:none;">
                        Open Etmam
                      </a>
                    </td>
                  </tr>
                </table>

                <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:12px;color:#94a3b8;line-height:1.6;margin-top:14px;">
                  If the button doesn’t work, copy &amp; paste this link:<br />
                  <span style="color:#60a5fa;">{{openAppUrl}}</span>
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding:16px 22px 20px 22px;border-top:1px solid #243047;">
                <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;font-size:12px;color:#94a3b8;line-height:1.6;">
                  You’re receiving this because task reminders are enabled in your Etmam settings.<br />
                  <span style="color:#cbd5e1;font-weight:800;">Etmam</span> • <span style="color:#94a3b8;">{{year}}</span>
                </div>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

// ✅ Exported render function uses the SAME constant name: TaskReminderHtml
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
    username: username ?? "",
    taskTitle: taskTitle ?? "",
    taskDescription: taskDescription || "",
    dueAt: dueAt ?? "",
    categoryName: categoryName || "—",
    importance: importance ?? "—",
    difficulty: difficulty ?? "—",
    openAppUrl: openAppUrl ?? "",
    year: new Date().getFullYear(),
  };

  return TaskReminderHtml.replace(/{{\s*([\w]+)\s*}}/g, (_, key) => {
    const value = vars[key] ?? "";
    return key === "openAppUrl" ? String(value) : escapeHtml(value);
  });
}


export function renderTaskReminderWhatsapp({
  username,
  taskTitle,
  taskDescription,
  dueAt,
  categoryName,
  importance,
  difficulty,
  openAppUrl,
}) {
  return `
🔔 *Task Reminder*

Hi ${username},

📌 *${taskTitle}*

📝 ${taskDescription || "No description"}

🕒 Due: ${dueAt}
📂 Category: ${categoryName || "General"}

⚡ Importance: ${importance}
🎯 Difficulty: ${difficulty}

🔗 ${openAppUrl}
`.trim();
}