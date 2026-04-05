import { createContext, useContext, useMemo, useState } from "react";
import { SERVER_URL } from "../middleware/config";

const MutemContext = createContext(null);

function makeId(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildActivityItems({ categories = [], tasks = [], notes = [] }) {
  return [
    ...categories.map((item, index) => ({
      id: item.id || makeId(`cat-${index}`),
      type: "category",
      title: item.name,
      subtitle: "Category created",
      pending: false,
    })),
    ...tasks.map((item, index) => ({
      id: item.id || makeId(`task-${index}`),
      type: "task",
      title: item.title || item.name,
      subtitle: item.category_name || item.description || "Task created",
      pending: false,
    })),
    ...notes.map((item, index) => ({
      id: item.id || makeId(`note-${index}`),
      type: "note",
      title: item.title || "New note",
      subtitle: item.content,
      pending: false,
    })),
  ];
}

export function MutemProvider({
  children,
  scope = "dashboard",
  planId = null,
  placeholder = "Ask Mutem anything...",
  initialInsight = null,
  applyCreatedItems,
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [activityItems, setActivityItems] = useState([]);
  const [insight, setInsight] = useState(initialInsight);

  async function sendMessage(overrideValue = null) {
    const finalText = (overrideValue ?? text).trim();
    if (!finalText || loading) return;

    const userMessage = {
      id: makeId("msg"),
      role: "user",
      type: "text",
      content: finalText,
      created_at: new Date().toISOString(),
    };

    const typingId = makeId("typing");

    setMessages((prev) => [
      ...prev,
      userMessage,
      {
        id: typingId,
        role: "assistant",
        type: "typing",
        content: "Mutem is thinking...",
        created_at: new Date().toISOString(),
      },
    ]);
    setText("");

    try {
      setLoading(true);

      const response = await fetch(`${SERVER_URL}/mutem/from-text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          text: finalText,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          scope,
          planId,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.ok) {
        throw new Error(data?.error || "Mutem failed to respond.");
      }

      const createdCategories = Array.isArray(data.categories) ? data.categories : [];
      const createdTasks = Array.isArray(data.tasks) ? data.tasks : [];
      const createdNotes = Array.isArray(data.notes) ? data.notes : [];

      if ((createdCategories.length || createdTasks.length || createdNotes.length) && applyCreatedItems) {
        applyCreatedItems({
          categories: createdCategories,
          tasks: createdTasks,
          notes: createdNotes,
        });
      }

      if (data?.insight?.title || data?.insight?.text) {
        setInsight(data.insight);
      }

      setActivityItems(
        buildActivityItems({
          categories: createdCategories,
          tasks: createdTasks,
          notes: createdNotes,
        })
      );

      setMessages((prev) =>
        prev.map((message) =>
          message.id === typingId
            ? {
                id: makeId("msg"),
                role: "assistant",
                type: data.mode || "text",
                content: data.message || "I’m here with you.",
                suggestions: data.suggestions || [],
                created_at: new Date().toISOString(),
              }
            : message
        )
      );
    } catch (error) {
      setMessages((prev) =>
        prev.map((message) =>
          message.id === typingId
            ? {
                id: makeId("msg"),
                role: "assistant",
                type: "text",
                content: error.message || "Mutem failed to respond.",
                created_at: new Date().toISOString(),
              }
            : message
        )
      );
    } finally {
      setLoading(false);
    }
  }

  const value = useMemo(
    () => ({
      scope,
      text,
      setText,
      loading,
      messages,
      activityItems,
      insight,
      placeholder,
      sendMessage,
    }),
    [scope, text, loading, messages, activityItems, insight, placeholder]
  );

  return <MutemContext.Provider value={value}>{children}</MutemContext.Provider>;
}

export function useMutem() {
  const context = useContext(MutemContext);
  if (!context) {
    throw new Error("useMutem must be used within MutemProvider");
  }
  return context;
}
