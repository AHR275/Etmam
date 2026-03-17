import { useState, useRef, useContext, useMemo } from "react";
import {
  SendHorizontal,
  Sparkles,
  AlertCircle,
  XCircle,
  FolderPlus,
  CheckCircle2,
  ListTodo,
  Loader2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
// import { SERVER_URL } from "../middleware/config.js";
import { SERVER_URL } from "../../middleware/config.js";

import { TasksContext } from "../../contexts/dashboardContexts.jsx";

export default function MutemInput() {
  const {
    tasks = [],
    categories = [],
    setTasks,
    setCategories,
  } = useContext(TasksContext);

  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activityItems, setActivityItems] = useState([]);

  const textareaRef = useRef(null);

  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";

  function autoResize(el) {
    if (!el) return;

    el.style.height = "auto";

    const maxHeight = 380;
    const newHeight = Math.min(el.scrollHeight, maxHeight);

    el.style.height = `${newHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }

  function handleChange(e) {
    setText(e.target.value);
    autoResize(e.target);
  }

  function normalizeCreatedTasks(data) {
    return data?.tasks || data?.data?.tasks || data?.created_tasks || [];
  }

  function normalizeCreatedCategories(data) {
    return data?.categories || data?.data?.categories || data?.created_categories || [];
  }

  function makeTempId(prefix = "tmp") {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function normalizeCategory(cat) {
    if (typeof cat === "string") {
      return {
        id: makeTempId("cat"),
        name: cat,
        optimistic: true,
      };
    }

    return {
      ...cat,
      id: cat?.id || makeTempId("cat"),
      name: cat?.name || t("mutemInput.unnamedCategory", "Unnamed category"),
      optimistic: true,
    };
  }

  function normalizeTask(task) {
    return {
      ...task,
      id: task?.id || makeTempId("task"),
      name: task?.name || t("mutemInput.unnamedTask", "Unnamed task"),
      optimistic: true,
    };
  }

  function buildActivityItems({ createdTasks = [], createdCategories = [], pending = false }) {
    const categoryItems = createdCategories.map((category) => ({
      type: "category",
      id: category.id || category.name || makeTempId("activity-cat"),
      title: typeof category === "string" ? category : category.name,
      subtitle: t("mutemInput.categoryCreated", "Category created"),
      pending,
      raw: category,
    }));

    const taskItems = createdTasks.map((task) => ({
      type: "task",
      id: task.id || task.name || makeTempId("activity-task"),
      title: task.name || t("mutemInput.unnamedTask", "Unnamed task"),
      subtitle:
        task.category_name ||
        task.description ||
        t("mutemInput.taskCreated", "Task created"),
      pending,
      raw: task,
    }));

    return [...categoryItems, ...taskItems];
  }

  function mergeCategoriesWithoutDuplicates(prev, incoming) {
    const incomingNames = new Set(
      incoming.map((c) => (typeof c === "string" ? c : c?.name).toLowerCase())
    );

    const filteredPrev = prev.filter(
      (c) => !incomingNames.has((c?.name || "").toLowerCase())
    );

    return [...incoming, ...filteredPrev];
  }

  function mergeTasksWithoutDuplicates(prev, incoming) {
    const incomingKeys = new Set(
      incoming.map((task) =>
        `${(task?.name || "").toLowerCase()}::${(task?.description || "").toLowerCase()}`
      )
    );

    const filteredPrev = prev.filter(
      (task) =>
        !incomingKeys.has(
          `${(task?.name || "").toLowerCase()}::${(task?.description || "").toLowerCase()}`
        )
    );

    return [...incoming, ...filteredPrev];
  }

  async function handleSubmit(e) {
    e?.preventDefault?.();

    if (!text.trim() || loading) return;

    const previousTasks = [...tasks];
    const previousCategories = [...categories];
    const submittedText = text.trim();

    const optimisticCategory = {
      id: makeTempId("cat"),
      name: t("mutemInput.creatingCategory", "Creating category..."),
      optimistic: true,
      pending: true,
    };

    const optimisticTask = {
      id: makeTempId("task"),
      name: submittedText.length > 60 ? `${submittedText.slice(0, 60)}...` : submittedText,
      description: t("mutemInput.creatingTask", "Mutem is creating tasks from your text"),
      optimistic: true,
      pending: true,
    };

    const optimisticActivities = buildActivityItems({
      createdCategories: [optimisticCategory],
      createdTasks: [optimisticTask],
      pending: true,
    });

    try {
      setLoading(true);
      setError("");

      setActivityItems(optimisticActivities);

      if (typeof setCategories === "function") {
        setCategories((prev) => [optimisticCategory, ...prev]);
      }

      if (typeof setTasks === "function") {
        setTasks((prev) => [optimisticTask, ...prev]);
      }

      setText("");

      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.overflowY = "hidden";
      }

      const response = await fetch(`${SERVER_URL}/mutem/from-text`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          text: submittedText,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.ok) {
        throw new Error(
          data?.error ||
            t("mutemInput.failedToCreateTasks", "Failed to create tasks.")
        );
      }

      const createdTasks = normalizeCreatedTasks(data).map(normalizeTask);
      const createdCategories = normalizeCreatedCategories(data).map(normalizeCategory);

      const finalTasks = createdTasks.map((task) => ({
        ...task,
        optimistic: false,
        pending: false,
      }));

      const finalCategories = createdCategories.map((category) => ({
        ...category,
        optimistic: false,
        pending: false,
      }));

      if (typeof setCategories === "function") {
        setCategories((prev) => {
          const noOptimistic = prev.filter((item) => !item?.optimistic);
          return mergeCategoriesWithoutDuplicates(noOptimistic, finalCategories);
        });
      }

      if (typeof setTasks === "function") {
        setTasks((prev) => {
          const noOptimistic = prev.filter((item) => !item?.optimistic);
          return mergeTasksWithoutDuplicates(noOptimistic, finalTasks);
        });
      }

      setActivityItems(
        buildActivityItems({
          createdTasks: finalTasks,
          createdCategories: finalCategories,
          pending: false,
        })
      );
    } catch (err) {
      console.error("Mutem error:", err);

      if (typeof setTasks === "function") {
        setTasks(previousTasks);
      }

      if (typeof setCategories === "function") {
        setCategories(previousCategories);
      }

      setActivityItems([]);
      setError(
        err.message || t("mutemInput.failedToCreateTasks", "Failed to create tasks.")
      );
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  const groupedActivity = useMemo(() => {
    if (!activityItems.length) return [];

    return [
      {
        label: t("mutemInput.latestActivity", "Latest activity"),
        items: activityItems,
      },
    ];
  }, [activityItems, t]);

  return (
    <div className="w-full space-y-4" dir={isRtl ? "rtl" : "ltr"}>
      {!!groupedActivity.length && (
        <div className="space-y-3">
          {groupedActivity.map((group, groupIndex) => (
            <div key={`${group.label}-${groupIndex}`} className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-semibold text-[var(--muted-foreground)]">
                  {group.label}
                </h3>

                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition"
                  onClick={() => setActivityItems([])}
                >
                  <XCircle className="h-4 w-4" />
                  <span>{t("common.close", "Close")}</span>
                </button>
              </div>

              <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]">
                {group.items.map((item, index) => {
                  const isLast = index === group.items.length - 1;

                  return (
                    <div
                      key={`${item.type}-${item.id}-${index}`}
                      className={`flex items-center gap-3 px-4 py-4 ${
                        !isLast ? "border-b border-[var(--border)]" : ""
                      }`}
                    >
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                          item.type === "category"
                            ? "bg-blue-500/10 text-blue-600"
                            : "bg-[var(--primary0)]/10 text-[var(--primary0)]"
                        }`}
                      >
                        {item.type === "category" ? (
                          <FolderPlus className="h-5 w-5" />
                        ) : (
                          <ListTodo className="h-5 w-5" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-medium text-[var(--foreground)]">
                            {item.title}
                          </p>

                          {item.pending ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-600">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              {t("mutemInput.pending", "Pending")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-0.5 text-xs text-green-600">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {t("mutemInput.created", "Created")}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 truncate text-sm text-[var(--muted-foreground)]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-3 w-full rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-3 shadow-sm"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary0)]/10 text-[var(--primary0)]">
          <Sparkles size={20} />
        </div>

        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={t("mutemInput.placeholder", "Ask Mutem to create tasks...")}
          className={`
            flex-1
            resize-none
            min-h-[44px]
            max-h-[380px]
            w-full
            rounded-2xl
            border border-[var(--border)]
            bg-[var(--background)]
            px-4 py-3
            text-[var(--foreground)]
            outline-none
            transition
            focus:border-[var(--primary0)]
            focus:ring-2
            focus:ring-[var(--primary0)]/20
            overflow-hidden
            ${isRtl ? "text-right" : "text-left"}
          `}
        />

        <button
          type="submit"
          disabled={loading || !text.trim()}
          aria-label={t("mutemInput.send", "Send")}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary0)] text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <SendHorizontal
              size={18}
              style={isRtl ? { transform: "scaleX(-1)" } : undefined}
            />
          )}
        </button>
      </form>

      {error && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-700">
          <div className="mb-2 flex items-center gap-2 font-medium">
            <AlertCircle size={18} />
            {t("mutemInput.errorTitle", "Creation failed")}
          </div>
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}