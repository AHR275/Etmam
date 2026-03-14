import { useState, useRef } from "react";
import { SendHorizontal, Sparkles, CheckCircle2, AlertCircle,XCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SERVER_URL } from "../middleware/config.js";

export default function MutemInput() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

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

  async function handleSubmit(e) {
    e?.preventDefault?.();

    if (!text.trim() || loading) return;

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await fetch(`${SERVER_URL}/mutem/from-text`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          text: text.trim(),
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

      // Save backend result so we can display it
      setResult(data);

      setText("");

      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.overflowY = "hidden";
      }
    } catch (err) {
      console.error("Mutem error:", err);
      setError(err.message || t("mutemInput.failedToCreateTasks", "Failed to create tasks."));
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

  const createdTasks =
    result?.tasks ||
    result?.data?.tasks ||
    result?.created_tasks ||
    [];

  const createdCategories =
    result?.categories ||
    result?.data?.categories ||
    result?.created_categories ||
    [];

  return (
    <div className="w-full space-y-4" dir={isRtl ? "rtl" : "ltr"}>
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
          <SendHorizontal
            size={18}
            style={isRtl ? { transform: "scaleX(-1)" } : undefined}
          />
        </button>
      </form>

      {loading && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--muted-foreground)]">
          {t("mutemInput.creating", "Creating tasks...")}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-700">
          <div className="mb-2 flex items-center gap-2 font-medium">
            <AlertCircle size={18} />
            {t("mutemInput.errorTitle", "Creation failed")}
          </div>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {result && !error && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm">
          <div className="mb-4 flex flex-row  justify-between  text-[var(--foreground)]">
            <div className="gap-2 flex flex-row items-center">

            <CheckCircle2 size={18} className="text-green-600" />
            <h3 className="font-semibold">
              {t("mutemInput.resultTitle", "Tasks created successfully")}
            </h3>
            </div>

            <button className="text-muted-foregound"
            onClick={()=>{setResult(null)}}
            >
                <XCircle className="w-6 h-6 text-muted-foregound">

                </XCircle>

            </button>

          </div>

          <div className="grid gap-3 sm:grid-cols-2 mb-4">
            <div className="rounded-xl bg-[var(--background)] p-3 border border-[var(--border)]">
              <p className="text-xs text-[var(--muted-foreground)]">
                {t("mutemInput.categories", "Categories")}
              </p>
              <p className="text-xl font-bold text-[var(--foreground)]">
                {createdCategories.length}
              </p>
            </div>

            <div className="rounded-xl bg-[var(--background)] p-3 border border-[var(--border)]">
              <p className="text-xs text-[var(--muted-foreground)]">
                {t("mutemInput.tasks", "Tasks")}
              </p>
              <p className="text-xl font-bold text-[var(--foreground)]">
                {createdTasks.length}
              </p>
            </div>
          </div>

          {createdCategories.length > 0 && (
            <div className="mb-4">
              <h4 className="mb-2 text-sm font-semibold text-[var(--foreground)]">
                {t("mutemInput.createdCategories", "Created categories")}
              </h4>
              <div className="flex flex-wrap gap-2">
                {createdCategories.map((category, index) => (
                  <span
                    key={category.id || category.name || index}
                    className="rounded-full bg-[var(--primary0)]/10 px-3 py-1 text-sm text-[var(--primary0)]"
                  >
                    {typeof category === "string" ? category : category.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {createdTasks.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-[var(--foreground)]">
                {t("mutemInput.createdTasks", "Created tasks")}
              </h4>

              <div className="space-y-2">
                {createdTasks.map((task, index) => (
                  <div
                    key={task.id || task.name || index}
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-[var(--foreground)]">
                          {task.name || t("mutemInput.unnamedTask", "Unnamed task")}
                        </p>

                        {task.description && (
                          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                            {task.description}
                          </p>
                        )}
                      </div>

                      {task.estimated_hours && (
                        <span className="shrink-0 rounded-full bg-[var(--primary0)]/10 px-2 py-1 text-xs text-[var(--primary0)]">
                          {task.estimated_hours}h
                        </span>
                      )}
                    </div>

                    {task.category_name && (
                      <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                        {t("mutemInput.category", "Category")}: {task.category_name}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!createdTasks.length && !createdCategories.length && (
            <pre className="overflow-auto rounded-xl bg-[var(--background)] p-3 text-xs text-[var(--foreground)]">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}