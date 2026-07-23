// Final Feature: Budget Notifications
// Fires a toast/bell notification only for the single HIGHEST budget tier
// the user has newly crossed since the last check (50/75/80/90/100), plus a
// separate one-time "exceeded" alert once spending goes over budget.
// Already-fired tiers (and every tier below the highest one just reached)
// are remembered in localStorage per calendar month so:
//   - jumping straight from 40% to 95% in a single check notifies "90%
//     reached" only - NOT 50%, 75% and 80% as well.
//   - re-fetching the dashboard/budget page never re-fires a tier that was
//     already shown.
const THRESHOLDS = [50, 75, 80, 90, 100];

const storageKey = (monthKey) => `gk_budget_notified_${monthKey}`;

const getMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}`;
};

const getNotifiedSet = (monthKey) => {
  try {
    const raw = localStorage.getItem(storageKey(monthKey));
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
};

const saveNotifiedSet = (monthKey, set) => {
  localStorage.setItem(storageKey(monthKey), JSON.stringify([...set]));
};

// t: i18next translate function, addToast: from useToast(), addNotification: from useNotifications() (optional)
export const checkBudgetThresholds = ({ percentage, monthlyBudget, remaining, t, addToast, addNotification }) => {
  if (!monthlyBudget || monthlyBudget <= 0) return;

  const monthKey = getMonthKey();
  const notified = getNotifiedSet(monthKey);
  let changed = false;

  const emit = (toastArgs) => {
    addToast(toastArgs);
    // Task 4: Notification Bell - every threshold crossing also becomes a
    // persistent entry in the bell dropdown (not just a transient toast).
    addNotification?.(toastArgs);
  };

  const tierMessages = {
    50: { type: "info", icon: "🟢", message: t("notifications.reached50") },
    75: { type: "info", icon: "🟡", message: t("notifications.reached75") },
    80: { type: "warning", icon: "🟡", message: t("notifications.reached80") },
    90: { type: "danger", icon: "🟠", message: t("notifications.reached90") },
    100: { type: "critical", icon: "🔴", message: t("notifications.reached100") },
  };

  // Find the single highest tier the current percentage has reached.
  const highestTier = [...THRESHOLDS].reverse().find((tier) => percentage >= tier);

  if (highestTier && !notified.has(String(highestTier))) {
    emit(tierMessages[highestTier]);
    changed = true;
    // Mark this tier AND every lower tier as notified - they've effectively
    // already been "passed through" and must never fire on their own later.
    THRESHOLDS.forEach((tier) => {
      if (tier <= highestTier) notified.add(String(tier));
    });
  }

  // "Exceeded" is a distinct, one-time alert (separate from the 100% tier)
  // for when spending has actually gone past the budget.
  if (percentage >= 100 && !notified.has("exceeded")) {
    notified.add("exceeded");
    changed = true;
    emit({
      type: "critical",
      icon: "🚨",
      message: `${t("notifications.exceeded")} ₹${Math.abs(remaining).toLocaleString("en-IN")}`,
    });
  }

  if (changed) saveNotifiedSet(monthKey, notified);
};

export default checkBudgetThresholds;
