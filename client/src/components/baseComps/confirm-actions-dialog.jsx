import { X, AlertTriangle, Trash2, ArrowRightLeft } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";

const VARIANT_STYLES = {
  danger: {
    icon: Trash2,
    iconClass: "text-red-500",
    buttonStyle: { backgroundColor: "#ef4444", color: "#ffffff" },
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "text-amber-500",
    buttonStyle: { backgroundColor: "#f59e0b", color: "#ffffff" },
  },
  primary: {
    icon: ArrowRightLeft,
    iconClass: "text-primary",
    buttonStyle: {},
  },
};

export function ConfirmActionDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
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
      if (e.key === "Escape" && !loading) onClose?.();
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

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={!loading ? onClose : undefined}
      />

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="   relative z-10 w-full max-w-md
            rounded-2xl border border-border bg-card shadow-lg
            max-h-[calc(100vh-2rem)] overflow-y-auto
            p-4"
          style={{
          backgroundColor: "var(--card)",
          border: "1px solid var(--border, rgba(255,255,255,0.12))",
        }}
         
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Icon className={`h-5 w-5 shrink-0 ${styles.iconClass}`} />
              <h2 className="text-lg font-semibold truncate">{title}</h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="p-2 hover:bg-secondary rounded-2 transition disabled:opacity-50"
              aria-label={t("common.close", "Close")}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {description ? (
            <p className="mb-6 text-sm text-muted-foreground leading-6">
              {description}
            </p>
          ) : null}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2 border border-border rounded-2 hover:bg-secondary transition disabled:opacity-50"
            >
              {cancelLabel || t("common.cancel", "Cancel")}
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 px-4 py-2 rounded-2 font-medium transition-opacity disabled:opacity-50"
              style={styles.buttonStyle}
            >
              {loading ? t("common.loading", "Loading...") : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}