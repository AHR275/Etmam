import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useMutem } from "../../../contexts/mutemContext.jsx";
import MutemConversation from "./mutem-conversation";
import MutemActivityList from "./mutem-activity-list";
import MutemAssistantBox from "./mutem-assistant-box.jsx";

export default function MutemPanel({ title, subtitle }) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const {
    messages,
    activityItems,
    insight,
    text,
    setText,
    loading,
    placeholder,
    sendMessage,
  } = useMutem();

  return (
    <section
      className="overflow-hidden rounded-[32px] border border-[var(--border)] bg-[var(--card)] shadow-sm"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div className="border-b border-[var(--border)] bg-[linear-gradient(135deg,rgba(59,130,246,0.08),rgba(245,158,11,0.06))] px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary0)]/12 text-[var(--primary0)]">
            <Sparkles size={18} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              {title || t("mutem.panelTitle", "Mutem")}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              {subtitle ||
                t(
                  "mutem.panelSubtitle",
                  "Talk through your tasks, ask for advice, or let Mutem organize the next step with you."
                )}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-4 md:p-5">
        <MutemConversation
          messages={messages}
          isRtl={isRtl}
          onSuggestionClick={(value) => sendMessage(value)}
        />

        <MutemActivityList
          items={activityItems}
          title={t("mutem.latestActivity", "Latest activity")}
        />

        <MutemAssistantBox
          text={text}
          setText={setText}
          loading={loading}
          onSubmit={() => sendMessage()}
          isRtl={isRtl}
          insight={insight}
          placeholder={placeholder}
        />
      </div>
    </section>
  );
}
