import { useEffect } from "react";

export default function Alert({
  title,
  description,
  variant = "info",
  onClose,
  isOpen,
}) {
  useEffect(() => {
    if (!isOpen || !onClose) return;

    const t = setTimeout(() => onClose(false), 2000);
    return () => clearTimeout(t);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const variants = {
    info: {
      container: "bg-blue-100",
      icon: "text-blue-500",
    },
    success: {
      container: "bg-green-100",
      icon: "text-green-500",
    },
    warning: {
      container: "bg-yellow-100",
      icon: "text-yellow-500",
    },
    error: {
      container: "bg-red-100",
      icon: "text-red-500",
    },
  };

  const style = variants[variant] || variants.info;

  return (
    <div
      className={`fixed top-6 left-1/2 -translate-x-1/2 
      w-[92%] max-w-xl z-[9999] 
      border rounded-2 shadow-sm flex items-start gap-3 
      px-3 py-2
      ${style.container}`}
      role="alert"
    >
      <div className={`text-xl my-auto ${style.icon}`}>
        {variant === "success" && "✅"}
        {variant === "error" && "❌"}
        {variant === "warning" && "⚠️"}
        {variant === "info" && "ℹ️"}
      </div>

      <div className="flex-1">
        {title && (
          <p className="font-semibold text-l text-[#121212] my-1">
            {title}
          </p>
        )}
        {description && (
          <p className="text-sm text-[#121212] opacity-90 my-auto">
            {description}
          </p>
        )}
      </div>

      {onClose && (
        <button
          onClick={() => onClose(false)}
          className="text-sm font-medium opacity-70 hover:opacity-100 my-auto transition"
        >
          ✕
        </button>
      )}
    </div>
  );
}