import { useRef } from "react";
import { Loader2, SendHorizontal, Sparkles } from "lucide-react";

export default function MutemComposer({
  text,
  setText,
  loading,
  onSubmit,
  isRtl,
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
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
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
        placeholder={placeholder}
        className={`
          flex-1
          min-h-[44px]
          max-h-[240px]
          w-full
          resize-none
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
  );
}