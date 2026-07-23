import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FiBell, FiCheck, FiTrash2, FiX } from "react-icons/fi";
import useNotifications from "../hooks/useNotifications";

// Task 4: Notification Bell System
// - Bell icon with a red unread-count badge
// - Dropdown panel listing notifications (newest first)
// - Mark individual / all as read, clear all
// - No external UI libraries; fully dark-mode + i18n aware (all displayed
//   messages were generated via t() in budgetNotifications.js, so they
//   automatically render in whichever language was active when the
//   threshold was crossed)
const NotificationBell = () => {
  const { t } = useTranslation();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll, deleteNotification } =
    useNotifications();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatTime = (iso) => {
    try {
      return new Date(iso).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
        aria-label={t("notificationsPanel.bellAria")}
        title={t("notificationsPanel.bellAria")}
      >
        <FiBell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] leading-4 font-semibold flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg shadow-lg z-30 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 dark:border-gray-700">
            <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
              {t("notificationsPanel.title")}
            </span>
            {notifications.length > 0 && (
              <div className="flex items-center gap-3">
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
                >
                  <FiCheck size={12} /> {t("notificationsPanel.markAllRead")}
                </button>
                <button
                  onClick={clearAll}
                  className="text-xs text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
                >
                  <FiTrash2 size={12} /> {t("notificationsPanel.clearAll")}
                </button>
              </div>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8 px-4">
                {t("notificationsPanel.empty")}
              </p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`group w-full flex items-start gap-2.5 px-4 py-3 border-b border-gray-50 dark:border-gray-700/60 hover:bg-gray-50 dark:hover:bg-gray-700/60 transition-colors ${
                    n.read ? "" : "bg-primary-50/60 dark:bg-primary-950/40"
                  }`}
                >
                  <button
                    onClick={() => markAsRead(n.id)}
                    className="flex-1 min-w-0 flex items-start gap-2.5 text-left"
                  >
                    {n.icon && <span className="text-base leading-5 shrink-0">{n.icon}</span>}
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm text-gray-700 dark:text-gray-200 whitespace-pre-line">
                        {n.message}
                      </span>
                      <span className="block text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                        {formatTime(n.createdAt)}
                      </span>
                    </span>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-primary-600 dark:bg-primary-400 shrink-0 mt-1.5" />
                    )}
                  </button>
                  <button
                    onClick={() => deleteNotification(n.id)}
                    className="shrink-0 p-1 rounded text-gray-300 hover:text-red-500 dark:text-gray-600 dark:hover:text-red-400 transition-colors"
                    aria-label={t("common.dismissNotificationAria")}
                    title={t("common.dismissNotificationAria")}
                  >
                    <FiX size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
