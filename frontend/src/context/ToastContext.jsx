import React, { createContext, useCallback, useRef, useState } from "react";

export const ToastContext = createContext();

let idCounter = 0;

// Reusable toast/notification system (Final Feature: Budget Notifications).
// No external library - plain React state + CSS animations (see index.css
// for .toast-enter / .toast-exit keyframes).
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    );
    // Let the exit animation play before actually removing it from the DOM
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 250);
    clearTimeout(timers.current[id]);
    delete timers.current[id];
  }, []);

  const addToast = useCallback(
    ({ type = "info", icon = "", message, duration = 5000 }) => {
      const id = ++idCounter;
      setToasts((prev) => [...prev, { id, type, icon, message, exiting: false }]);
      timers.current[id] = setTimeout(() => removeToast(id), duration);
      return id;
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
};
