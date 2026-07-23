import React from "react";
import { useTranslation } from "react-i18next";
import { FiX } from "react-icons/fi";
import useToast from "../hooks/useToast";

const TYPE_STYLES = {
  info: "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950 dark:border-blue-800 dark:text-blue-200",
  success: "bg-green-50 border-green-200 text-green-800 dark:bg-green-950 dark:border-green-800 dark:text-green-200",
  warning: "bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-950 dark:border-yellow-800 dark:text-yellow-200",
  danger: "bg-orange-50 border-orange-200 text-orange-800 dark:bg-orange-950 dark:border-orange-800 dark:text-orange-200",
  critical: "bg-red-50 border-red-200 text-red-800 dark:bg-red-950 dark:border-red-800 dark:text-red-200",
};

// Reusable Toast/Notification container - fixed top-right, stacked, animated,
// dark-mode aware. Used for Budget Notifications (Final Feature).
const ToastContainer = () => {
  const { t } = useTranslation();
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="alert"
          className={`flex items-start gap-3 border rounded-lg shadow-lg px-4 py-3 ${
            TYPE_STYLES[toast.type] || TYPE_STYLES.info
          } ${toast.exiting ? "toast-exit" : "toast-enter"}`}
        >
          {toast.icon && <span className="text-lg leading-5 shrink-0">{toast.icon}</span>}
          <p className="text-sm font-medium flex-1 whitespace-pre-line">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="shrink-0 opacity-60 hover:opacity-100"
            aria-label={t("common.dismissNotificationAria")}
          >
            <FiX size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
