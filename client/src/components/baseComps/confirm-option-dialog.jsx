/**
 * ConfirmOptionsDialog.jsx
 *
 * Plain dialog content — no portal, no scroll lock, no Escape handling.
 * Wrap with <PortalWrapper> to get all of that for free.
 *
 * Usage:
 *   <PortalWrapper isOpen={isOpen} onClose={onClose}>
 *     <ConfirmOptionsDialog
 *       onClose={onClose}
 *       title="Choose an action"
 *       options={[...]}
 *     />
 *   </PortalWrapper>
 */

import { useState } from "react";
import { X, AlertTriangle, Trash2, ArrowRightLeft } from "lucide-react";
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
      "border-[var(--border0)] hover:border-primary0/40 hover:bg-primary0/10",
  },
};

export function ConfirmOptionsDialog({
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
  const [loadingOptionKey, setLoadingOptionKey] = useState(null);

  const isLoading = loading || loadingOptionKey !== null;
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const Icon = CustomIcon || styles.icon;

  const handleOptionClick = async (option, index) => {
    const optionKey = option.key || option.label || index;

    if (isLoading || option?.disabled) return;

    try {
      setLoadingOptionKey(optionKey);
      await option?.onClick?.();
      onClose?.();
    } finally {
      setLoadingOptionKey(null);
    }
  };

  return (
    <div
      className="
        w-full max-w-md
        rounded-2xl border border-[var(--border0)] bg-card shadow-lg
        max-h-[calc(100vh-2rem)] overflow-y-auto
        p-4
      "
      style={{
        backgroundColor: "var(--card)",
        border: "1px solid var(--border0, rgba(255,255,255,0.12))",
      }}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Icon className={`h-5 w-5 shrink-0 ${styles.iconClass}`} />
          <p className="text-3xl text-foreground">{title}</p>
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

      {/* Description */}
      {description ? (
        <p className="mb-5 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      ) : null}

      {/* Options */}
      <div className="flex flex-col gap-2">
        {options.map((option, index) => {
          const OptionIcon = option.icon;

          return (
            <button
              key={option.key || option.label || index}
              type="button"
              onClick={() => handleOptionClick(option, index)}
              disabled={isLoading || option.disabled}
              className={`
                rounded-2 border p-4 text-left transition
                disabled:cursor-not-allowed disabled:opacity-50
                ${option.className || styles.optionClass}
              `}
            >
              <div className="flex items-start gap-3">
                {OptionIcon ? (
                  <OptionIcon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                ) : null}

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">{option.label}</p>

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

      {/* Cancel */}
      <button
        type="button"
        onClick={onClose}
        disabled={loading}
        className="
          mt-4 w-full rounded-2 border border-[var(--border0)] px-4 py-2
          transition hover:bg-secondary disabled:opacity-50
        "
      >
        <p className="m-0 p-0 text-foreground">
          {cancelLabel || t("common.cancel", "Cancel")}
        </p>
      </button>
    </div>
  );
}

export default ConfirmOptionsDialog;