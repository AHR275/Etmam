// components/mutem/mutem-assistant-box.jsx
import { useRef } from "react";
import { ArrowUp, Loader2, Lightbulb } from "lucide-react";

export default function MutemAssistantBox({
  text,
  setText,
  loading,
  onSubmit,
  isRtl,
  insight,
  placeholder = "Ask Mutem anything...",
}) {
  const textareaRef = useRef(null);

  function autoResize(el) {
    if (!el) return;

    el.style.height = "auto";

    const maxHeight = 240;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);

    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }

  function handleChange(e) {
    setText(e.target.value);
    autoResize(e.target);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  }

  return (
    <div className="w-full overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--card)] shadow-sm">
      {insight ? (
        <div className="flex items-start gap-3 border-b border-[var(--border)] bg-[linear-gradient(135deg,rgba(59,130,246,0.07),rgba(245,158,11,0.06))] px-4 py-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary0)]/10 text-[var(--primary0)]">
            <Lightbulb className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--foreground)]">
              {insight.title}
            </p>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              {insight.text}
            </p>
          </div>
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="p-3"
      >
        <div className="rounded-[26px] border border-[var(--border)] bg-[var(--background)] p-2">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder={placeholder}
            className={`
              min-h-[54px]
              max-h-[240px]
              w-full
              resize-none
              bg-transparent
              px-3 py-2
              text-[15px]
              text-[var(--foreground)]
              outline-none
              overflow-hidden
              placeholder:text-[var(--muted-foreground)]
              ${isRtl ? "text-right" : "text-left"}
            `}
          />

          <div className="flex items-center justify-end px-2 pb-1 pt-2">
            <button
              type="submit"
              disabled={loading || !text.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary0)] text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
