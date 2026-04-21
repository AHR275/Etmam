import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function VerificationEmailDialog({
  user,
  isOpen,
  onClose,
  onSubmit,
  errors,
  loading = false,
}) {
  const { t } = useTranslation();

  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    const nextEmail =
      user?.contacts?.find((c) => c.type === "email")?.value || "";

    setEmail(nextEmail);
  }, [user, isOpen]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={!loading ? onClose : undefined}
        />
        <div className="relative bg-card border border-border rounded-2 shadow-lg max-w-[500px] w-full max-h-[90vh] overflow-y-auto p-6 z-10">
          <div className="flex items-center justify-between mb-6 sticky top-0 bg-card pb-2">
            <h2 className="text-xl font-semibold">{t("dialogs.verifyEmail.title")}</h2>
            <button
              className="p-2 hover:bg-secondary rounded-circle transition-colors"
              aria-label={t("common.close")}
              onClick={onClose}
              disabled={loading}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-x w-5 h-5"
              >
                <path d="M18 6 6 18"></path>
                <path d="m6 6 12 12"></path>
              </svg>
            </button>
          </div>

          <form
            className="flex flex-column gap-2 mb-[10px]"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit(e, email);
            }}
          >
            <div className="flex flex-column gap-4">
              <div>
                <label htmlFor="email">{t("dialogs.verifyEmail.emailLabel")}</label>
                <input
                  type="email"
                  name="email"
                  placeholder={t("dialogs.verifyEmail.emailPlaceholder")}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.currentTarget.value);
                  }}
                  disabled={loading}
                  className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex  items-center  justify-center gap-2 px-4 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity"
            >
              {loading ? t("common.loading", "Loading...") : t("dialogs.verifyEmail.submit")}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
