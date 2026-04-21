import { useEffect, useRef } from "react";
import MutemMessage from "./mutem-message";

export default function MutemConversation({
  messages,
  isRtl,
  onSuggestionClick,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  if (!messages.length) {
    return (
      <div className="rounded-[28px] border border-[var(--border)] bg-[var(--background)]/70 px-4 py-10 text-center">
        <p className="text-sm text-[var(--muted-foreground)]">
          Start the conversation. Mutem can help you think, plan, and turn messy ideas into clear next steps.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-[28px] border border-[var(--border)] bg-[var(--background)]/70 p-3 md:p-4">
      <div className="max-h-[460px] overflow-y-auto space-y-3 px-1">
        {messages.map((message) => (
          <MutemMessage
            key={message.id}
            message={message}
            isRtl={isRtl}
            onSuggestionClick={onSuggestionClick}
          />
        ))}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
