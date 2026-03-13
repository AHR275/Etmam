import { useState, useRef } from "react";
import { SendHorizontal, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SERVER_URL } from "../middleware/config.js";

export default function MutemInput() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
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
        throw new Error(data?.error || t("mutemInput.failedToCreateTasks", "Failed to create tasks."));
      }

      setText("");

      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.overflowY = "hidden";
      }
    } catch (err) {
      console.error("Mutem error:", err);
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

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex items-end gap-3 w-full rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-3 shadow-sm`}
      dir={isRtl ? "rtl" : "ltr"}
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
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2 bg-[var(--primary0)] text-white transition hover:opacity-90 disabled:opacity-50"
      >
        <SendHorizontal
  size={18}
  style={isRtl ? { transform: "scaleX(-1)" } : undefined}
/>
      </button>
    </form>
  );
}