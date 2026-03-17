import { useContext, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { TasksContext } from "../../contexts/dashboardContexts.jsx";
import { SERVER_URL } from "../../middleware/config.js";

import MutemInsightBar from "./mutem-insight-bar";
import MutemConversation from "./mutem-conversation";
import MutemActivityList from "./mutem-activity-list";
import MutemComposer from "./mutem-composer";
import MutemAssistantBox from "./mutem-assistant-box.jsx";

function makeId(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isTaskCompletedOnDate(task, dateStr, toYMDInTZ) {
  const completed =
    task?.completed_dates ||
    task?.completedDates ||
    [];

  return completed.some((c) => toYMDInTZ(c.completed_on) === dateStr);
}

export default function MutemPanel() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";

  const {
    tasks = [],
    categories = [],
    dailyEvaluation = [],
    setTasks,
    setCategories,
    toYMDInTZ,
  } = useContext(TasksContext);

  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [activityItems, setActivityItems] = useState([]);
  const [messages, setMessages] = useState([

  ]);

  const [insight, setInsight] = useState({
    title: t("mutem.insightTitle", "Mutem advice for today"),
    text: t(
      "mutem.insightText",
      "Based on your workload, try finishing one short task first before adding more."
    ),
  });

  function addUserMessage(content) {
    setMessages((prev) => [
      ...prev,
      {
        id: makeId("msg"),
        role: "user",
        type: "text",
        content,
        created_at: new Date().toISOString(),
      },
    ]);
  }

  function addTypingMessage() {
    const id = makeId("typing");

    setMessages((prev) => [
      ...prev,
      {
        id,
        role: "assistant",
        type: "typing",
        content: t("mutem.thinking", "Mutem is thinking..."),
        created_at: new Date().toISOString(),
      },
    ]);

    return id;
  }

  function replaceTypingMessage(typingId, nextMessage) {
    setMessages((prev) =>
      prev.map((item) => (item.id === typingId ? nextMessage : item))
    );
  }

  function removeTypingMessage(typingId) {
    setMessages((prev) => prev.filter((item) => item.id !== typingId));
  }

  function createOptimisticActivity(promptText) {
    return [
      {
        id: makeId("activity-task"),
        type: "task",
        title:
          promptText.length > 60 ? `${promptText.slice(0, 60)}...` : promptText,
        subtitle: t("mutem.creating", "Mutem is preparing a plan"),
        pending: true,
      },
    ];
  }

  async function handleSubmit(overrideValue = null) {
    const finalText = (overrideValue ?? text).trim();
    if (!finalText || loading) return;

    addUserMessage(finalText);
    setText("");

    const typingId = addTypingMessage();

    try {
      setLoading(true);

      const response = await fetch(`${SERVER_URL}/mutem/from-text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          text: finalText,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.ok) {
        throw new Error(data?.error || t("mutem.failed", "Mutem failed to respond."));
      }

      const mode = data.mode || "text";
      const replyText =
        data.message ||
        data.reply?.message ||
        t("mutem.defaultReply", "I understood your request.");

      const suggestions = data.suggestions || data.reply?.suggestions || [];
      const createdTasks = data.tasks || data.reply?.tasks || [];
      const createdCategories = data.categories || data.reply?.categories || [];
      const nextInsight = data.insight || data.reply?.insight || null;

      if (nextInsight) {
        setInsight(nextInsight);
      }

      if (mode === "needs_info") {
        replaceTypingMessage(typingId, {
          id: makeId("msg"),
          role: "assistant",
          type: "question",
          content: replyText,
          suggestions,
          created_at: new Date().toISOString(),
        });
        return;
      }

      if (mode === "tasks_created" || mode === "mixed") {
        setActivityItems(createOptimisticActivity(finalText));

        replaceTypingMessage(typingId, {
          id: makeId("msg"),
          role: "assistant",
          type: "text",
          content: replyText,
          suggestions,
          created_at: new Date().toISOString(),
        });

        const nextActivities = [
          ...createdCategories.map((item, index) => ({
            id: item.id || makeId(`cat-${index}`),
            type: "category",
            title: item.name,
            subtitle: t("mutem.categoryCreated", "Category created"),
            pending: false,
          })),
          ...createdTasks.map((item, index) => ({
            id: item.id || makeId(`task-${index}`),
            type: "task",
            title: item.name,
            subtitle:
              item.category_name ||
              item.description ||
              t("mutem.taskCreated", "Task created"),
            pending: false,
          })),
        ];

        setActivityItems(nextActivities);

        if (typeof setCategories === "function" && createdCategories.length) {
          setCategories((prev) => [...createdCategories, ...prev]);
        }

        if (typeof setTasks === "function" && createdTasks.length) {
          setTasks((prev) => [...createdTasks, ...prev]);
        }

        return;
      }

      if (mode === "advice") {
        replaceTypingMessage(typingId, {
          id: makeId("msg"),
          role: "assistant",
          type: "advice",
          content: replyText,
          suggestions,
          created_at: new Date().toISOString(),
        });
        return;
      }

      replaceTypingMessage(typingId, {
        id: makeId("msg"),
        role: "assistant",
        type: "text",
        content: replyText,
        suggestions,
        created_at: new Date().toISOString(),
      });
    } catch (err) {
      removeTypingMessage(typingId);

      setMessages((prev) => [
        ...prev,
        {
          id: makeId("msg"),
          role: "assistant",
          type: "text",
          content:
            err.message || t("mutem.failed", "Mutem failed to respond."),
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const summary = useMemo(() => {
    const todayStr = toYMDInTZ(new Date());

    const todaysTasks = tasks.filter((task) => {
      if (!task) return false;

      if (task.date === todayStr || task.start_date === todayStr) return true;

      if (task.due_date && toYMDInTZ(task.due_date) === todayStr) return true;
      if (task.due_at && toYMDInTZ(task.due_at) === todayStr) return true;

      return false;
    });

    const completedToday = tasks.filter((task) =>
      isTaskCompletedOnDate(task, todayStr, toYMDInTZ)
    );

    const overdueTasks = tasks.filter((task) => {
      const due = task?.due_date || task?.due_at;
      if (!due) return false;

      const dueStr = toYMDInTZ(due);
      const isDone = isTaskCompletedOnDate(task, dueStr, toYMDInTZ);

      return dueStr < todayStr && !isDone;
    });

    const lastEval = dailyEvaluation?.[dailyEvaluation.length - 1] || null;

    let focusText = "Balanced";
    if (overdueTasks.length >= 5) focusText = "Recover";
    else if (todaysTasks.length >= 8) focusText = "Busy day";
    else if (completedToday.length >= 3) focusText = "Good momentum";

    return {
      todaysTasks: todaysTasks.length,
      completedToday: completedToday.length,
      overdueTasks: overdueTasks.length,
      focusText,
      mode: loading ? "Thinking..." : "Ready",
      lastScore:
        lastEval?.score ??
        lastEval?.evaluation_score ??
        lastEval?.value ??
        null,
    };
  }, [tasks, dailyEvaluation, toYMDInTZ, loading]);

  return (
    <div className="w-full space-y-4" dir={isRtl ? "rtl" : "ltr"}>
    

   

      <MutemConversation
        messages={messages}
        isRtl={isRtl}
        onSuggestionClick={(value) => handleSubmit(value)}
      />


      <MutemActivityList
        items={activityItems}
        title={t("mutem.latestActivity", "Latest activity")}
      />
        <MutemAssistantBox
  text={text}
  setText={setText}
  loading={loading}
  onSubmit={() => handleSubmit()}
  isRtl={isRtl}
  insight={insight}
  placeholder={t(
    "mutem.placeholder",
    "Ask Mutem to create tasks, organize your day, or give advice..."
  )}
/>
 
    </div>
  );
}