import React from "react";
import { FiAlertTriangle, FiAlertOctagon } from "react-icons/fi";
import { useTranslation } from "react-i18next";

// Feature 3: Budget Alerts - warns at 80%, 90%, and shows a hard red warning at 100%+
const BudgetAlert = ({ percentage, monthlyBudget }) => {
  const { t } = useTranslation();

  if (!monthlyBudget || monthlyBudget <= 0 || percentage < 80) return null;

  const exceeded = percentage >= 100;
  const danger = percentage >= 90;

  const styles = exceeded
    ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-950 dark:border-red-800 dark:text-red-300"
    : danger
    ? "bg-orange-50 border-orange-300 text-orange-700 dark:bg-orange-950 dark:border-orange-800 dark:text-orange-300"
    : "bg-yellow-50 border-yellow-300 text-yellow-700 dark:bg-yellow-950 dark:border-yellow-800 dark:text-yellow-300";

  const message = exceeded
    ? t("alerts.exceeded")
    : danger
    ? t("alerts.warning90")
    : t("alerts.warning80");

  const Icon = exceeded ? FiAlertOctagon : FiAlertTriangle;

  return (
    <div className={`flex items-center gap-3 border rounded-lg px-4 py-3 mb-6 ${styles}`}>
      <Icon size={20} className="shrink-0" />
      <p className="text-sm font-medium">
        {message} ({Math.round(percentage)}%)
      </p>
    </div>
  );
};

export default BudgetAlert;
