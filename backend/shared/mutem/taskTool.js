export const taskTools = [
  {
    type: "function",
    function: {
      name: "create_tasks",
      description:
        "Creates one or more tasks from a user's natural-language request. Split compound requests into multiple tasks when appropriate. For one_time tasks, due_at is required. For recurring tasks, recurrence_frequency is required and recurrence_interval must be at least 1. If reminder_enabled is true, reminder_before_minutes must be provided and be >= 0. Create subtasks when the user request clearly contains smaller actionable steps.",
      parameters: {
        type: "object",
        properties: {
          tasks: {
            type: "array",
            description: "List of tasks to create.",
            items: {
              type: "object",
              properties: {
                title: {
                  type: "string",
                  description: "Concise title of the task."
                },
                description: {
                  type: "string",
                  description: "Optional extra details."
                },
                difficulty: {
                  type: "string",
                  enum: ["easy", "medium", "hard"],
                  description: "Defaults to easy if omitted."
                },
                importance: {
                  type: "string",
                  enum: ["low", "medium", "high"],
                  description: "Defaults to medium if omitted."
                },
                type: {
                  type: "string",
                  enum: ["one_time", "recurring"],
                  description:
                    "Use one_time if it happens once, recurring if it repeats."
                },
                category_name: {
                  type: "string",
                  description:
                    "Logical category name such as Work, Study, Health, Personal."
                },
                category_color: {
                  type: "string",
                  description:
                    "Hex color for the category, such as #3B82F6. Always provide a color when category_name is provided."
                },
                due_at: {
                  type: "string",
                  description:
                    "ISO 8601 timestamp. Required if type is one_time."
                },
                time_of_day: {
                  type: "string",
                  description:
                    "Optional HH:MM:SS time for recurring tasks or reminders."
                },
                recurrence_frequency: {
                  type: "string",
                  enum: ["daily", "weekly", "monthly", "yearly"],
                  description: "Required for recurring tasks."
                },
                recurrence_interval: {
                  type: "integer",
                  minimum: 1,
                  description: "Must be >= 1. Defaults to 1."
                },
                recurrence_by_weekday: {
                  type: "array",
                  items: {
                    type: "integer",
                    enum: [1, 2, 3, 4, 5, 6, 7]
                  },
                  description:
                    "Only for weekly recurrence. 1=Mon ... 7=Sun."
                },
                recurrence_by_monthday: {
                  type: "array",
                  items: {
                    type: "integer",
                    enum: [
                      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
                      11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
                      21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31
                    ]
                  },
                  description:
                    "Only for monthly/yearly recurrence."
                },
                recurrence_start_date: {
                  type: "string",
                  description: "Optional YYYY-MM-DD date."
                },
                recurrence_end_date: {
                  type: "string",
                  description: "Optional YYYY-MM-DD date."
                },
                recurrence_count: {
                  type: "integer",
                  minimum: 1,
                  description:
                    "Optional number of occurrences before recurrence ends."
                },
                recurrence_anchor_date: {
                  type: "string",
                  description:
                    "Optional YYYY-MM-DD anchor date for recurrence alignment."
                },
                pinned: {
                  type: "boolean",
                  description: "Defaults to false."
                },
                position: {
                  type: "integer",
                  minimum: 0,
                  description: "Optional list position. Defaults to 0."
                },
                reminder_enabled: {
                  type: "boolean",
                  description: "Defaults to false."
                },
                reminder_before_minutes: {
                  type: "integer",
                  minimum: 0,
                  description:
                    "Required if reminder_enabled is true. Must be >= 0."
                },
                subtasks: {
                  type: "array",
                  description:
                    "Optional subtasks to create under the parent task when the user request implies multiple concrete steps.",
                  items: {
                    type: "object",
                    properties: {
                      title: {
                        type: "string",
                        description: "Short subtask title."
                      },
                      description: {
                        type: "string",
                        description: "Optional subtask description."
                      }
                    },
                    required: ["title"],
                    additionalProperties: false
                  }
                }
              },
              required: ["title", "type"],
              additionalProperties: false
            }
          }
        },
        required: ["tasks"],
        additionalProperties: false
      }
    }
  }
];