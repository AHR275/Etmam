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
    return 
  }

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="max-h-[420px] overflow-y-auto space-y-3 pr-1">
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