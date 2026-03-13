import OpenAI from "openai";
import { taskTools } from "./taskTool.js";
import { buildTaskPrompt } from "./taskPrompt.js";

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

function tryParseArgs(rawArgs) {
  if (!rawArgs) return null;
  if (typeof rawArgs === "object") return rawArgs;

  try {
    return JSON.parse(rawArgs);
  } catch {
    return null;
  }
}

function validateTask(task) {
  if (!task.title || !task.type) {
    throw new Error("Each task must include title and type.");
  }

  if (task.type === "one_time" && !task.due_at) {
    throw new Error("due_at is required for one_time tasks.");
  }

  if (task.type === "recurring") {
    if (!task.recurrence_frequency) {
      throw new Error("recurrence_frequency is required for recurring tasks.");
    }

    if (
      task.recurrence_interval !== undefined &&
      task.recurrence_interval < 1
    ) {
      throw new Error("recurrence_interval must be at least 1.");
    }
  }

  if (task.reminder_enabled === true) {
    if (
      task.reminder_before_minutes === undefined ||
      task.reminder_before_minutes < 0
    ) {
      throw new Error(
        "reminder_before_minutes is required and must be >= 0 when reminder_enabled is true."
      );
    }
  }
}

export async function parseTasksWithGroq({
  userText,
  categories = [],
  userId,
  userTimezone = "Asia/Riyadh",
}) {
  const prompt = buildTaskPrompt({
    userText,
    nowIso: new Date().toISOString(),
    userTimezone,
    categories,
    userId,
  });

  const messages = [
    {
      role: "system",
      content:
        "You are a task parsing assistant. Always use the create_tasks tool when the user is asking to create, schedule, or organize tasks.",
    },
    {
      role: "user",
      content: prompt,
    },
  ];

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
    tools: taskTools,
    tool_choice: {
      type: "function",
      function: { name: "create_tasks" },
    },
  });

  const toolCalls = response?.choices?.[0]?.message?.tool_calls || [];
  const toolCall = toolCalls.find(
    (call) => call?.function?.name === "create_tasks"
  );

  if (!toolCall?.function) {
    throw new Error("Groq did not return a create_tasks tool call.");
  }

  const args = tryParseArgs(toolCall.function.arguments);

  if (!args || !Array.isArray(args.tasks)) {
    throw new Error("Groq returned invalid task arguments.");
  }

  for (const task of args.tasks) {
    validateTask(task);
  }

  return args.tasks;
}