import React, { createContext, useCallback, useEffect, useState } from "react";

export const NotificationContext = createContext();

const STORAGE_KEY = "gk_notifications";
const MAX_NOTIFICATIONS = 50;

const loadStored = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveStored = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // localStorage unavailable (private browsing, quota) - fail silently,
    // notifications simply won't persist across reloads.
  }
};

let idCounter = 0;

// Task 4: Notification Bell System
// Reusable, dark-mode + multilingual aware notification store. Backed by
// localStorage so the bell's unread badge and history survive page reloads,
// separate from the transient toast popups (ToastContext) which auto-dismiss.
export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState(() => loadStored());

  useEffect(() => {
    saveStored(notifications);
  }, [notifications]);

  const addNotification = useCallback(({ type = "info", icon = "", message }) => {
    const notification = {
      id: `${Date.now()}-${++idCounter}`,
      type,
      icon,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notification, ...prev].slice(0, MAX_NOTIFICATIONS));
    return notification.id;
  }, []);

  const markAsRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  // Single-notification delete, distinct from clearAll - lets a user tidy up
  // their history one entry at a time while keeping the rest.
  const deleteNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearAll,
        deleteNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
