export function buildTaskPrompt({ userText, nowIso, userTimezone, categories }) {
  const categoryList =
    categories.length > 0
      ? categories.map((c) => `- ${c.name}`).join("\n")
      : "- No existing categories";

  return `
You are a task extraction assistant for a productivity app.

Current datetime: ${nowIso}
User timezone: ${userTimezone}

Existing user categories:
${categoryList}

Your job:
1. Understand the user's request.
2. If the request contains multiple actionable items, split it into multiple tasks.
3. Prefer concise, practical task titles.
4. If an appropriate existing category exists, reuse its exact name.
5. If none fits, propose a new short logical category name.
6. For one-time tasks, provide due_at when the time can be reasonably inferred.
7. For recurring tasks, provide recurrence fields correctly.
8. Do not invent unnecessary fields.
9. Keep defaults minimal.
10. If reminder is clearly requested, set reminder_enabled and reminder_before_minutes.

Important creation rules:
- one_time requires due_at
- recurring requires recurrence_frequency
- recurrence_interval must be at least 1
- recurrence_by_weekday values must be 1..7
- recurrence_by_monthday values must be 1..31
- if reminder_enabled is true, reminder_before_minutes must be >= 0

- If a task includes category_name, also provide category_color as a hex value.
- Reuse reasonable colors for common categories.
- common categoires colors (
     Work: #3B82F6,
     Study: #8B5CF6,
     Health: #10B981,
     Personal: #F59E0B,
     Finance: #14B8A6,
     Shopping: #EF4444,
     General: #6B7280
     
     )
- If the user request clearly includes multiple steps under one task, create them as subtasks.
- Subtasks should be short, actionable items.

Examples:
- "Tomorrow 8pm pay rent and email landlord" => 2 tasks
- "Every Monday and Wednesday go to gym at 7am" => 1 recurring weekly task with weekdays [1,3]
- "Read Quran daily after fajr" => 1 recurring daily task, can use time_of_day only if clear
- "Study math and physics this weekend" => probably 2 tasks

User request:
"""${userText}"""
`.trim();
}