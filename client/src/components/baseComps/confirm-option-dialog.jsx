import { X, AlertTriangle, Trash2, ArrowRightLeft } from "lucide-react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

const VARIANT_STYLES = {
  danger: {
    icon: Trash2,
    iconClass: "text-red-500",
    optionClass:
      "border-red-500/25 hover:border-red-500/50 hover:bg-red-500/10",
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "text-amber-500",
    optionClass:
      "border-amber-500/25 hover:border-amber-500/50 hover:bg-amber-500/10",
  },
  primary: {
    icon: ArrowRightLeft,
    iconClass: "text-primary",
    optionClass:
      "border-border hover:border-primary/40 hover:bg-primary/10",
  },
};

export function ConfirmOptionsDialog({
  isOpen,
  onClose,
  title,
  description,
  options = [],
  cancelLabel,
  variant = "primary",
  loading = false,
  icon: CustomIcon,
}) {
  const { t } = useTranslation();

  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const Icon = CustomIcon || styles.icon;

  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e) => {
      if (e.key === "Escape" && !loading) {
        onClose?.();
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, onClose, loading]);

  if (!isOpen) return null;

  const handleOptionClick = async (option) => {
    if (loading || option?.disabled) return;

    await option?.onClick?.();
  };

  return (
    <div className="fixed inset-0 z-[9999]">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={!loading ? onClose : undefined}
      />

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className="
            relative z-10 w-full max-w-md
            rounded-2xl border border-border bg-card shadow-lg
            max-h-[calc(100vh-2rem)] overflow-y-auto
            p-4
          "
          style={{
            backgroundColor: "var(--card)",
            border: "1px solid var(--border, rgba(255,255,255,0.12))",
          }}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Icon className={`h-5 w-5 shrink-0 ${styles.iconClass}`} />

              <h2 className="truncate text-lg font-semibold text-foreground">
                {title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-2 p-2 transition hover:bg-secondary disabled:opacity-50"
              aria-label={t("common.close", "Close")}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {description ? (
            <p className="mb-5 text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          ) : null}

          <div className="space-y-3">
            {options.map((option, index) => {
              const OptionIcon = option.icon;

              return (
                <button
                  key={option.key || option.label || index}
                  type="button"
                  onClick={() => handleOptionClick(option)}
                  disabled={loading || option.disabled}
                  className={`
                    w-full rounded-2xl border p-4 text-left transition
                    disabled:cursor-not-allowed disabled:opacity-50
                    ${option.className || styles.optionClass}
                  `}
                >
                  <div className="flex items-start gap-3">
                    {OptionIcon ? (
                      <OptionIcon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                    ) : null}

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">
                        {option.label}
                      </p>

                      {option.description ? (
                        <p className="mt-1 text-sm leading-5 text-muted-foreground">
                          {option.description}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="
              mt-4 w-full rounded-2 border border-border px-4 py-2
              transition hover:bg-secondary disabled:opacity-50
            "
          >
            {cancelLabel || t("common.cancel", "Cancel")}
          </button>
        </div>
      </div>
    </div>
  );
}