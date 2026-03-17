export default function MutemMessage({ message, isRtl, onSuggestionClick }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[88%] rounded-3xl px-4 py-3 shadow-sm ${
          isUser
            ? "bg-[var(--primary0)] text-white"
            : "border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"
        }`}
      >
        <p className={`whitespace-pre-wrap text-sm ${isRtl ? "text-right" : "text-left"}`}>
          {message.content}
        </p>

        {!!message.suggestions?.length && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.suggestions.map((item, index) => (
              <button
                key={`${item}-${index}`}
                type="button"
                onClick={() => onSuggestionClick(item)}
                className="rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs text-[var(--foreground)] transition hover:bg-[var(--accent)]"
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}