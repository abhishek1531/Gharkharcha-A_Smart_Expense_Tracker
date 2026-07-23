import React from "react";
import { useTranslation } from "react-i18next";

const BudgetCard = ({ monthlyBudget, budgetUsed, budgetRemaining, budgetPercentage }) => {
  const { t } = useTranslation();
  const pct = Math.min(budgetPercentage, 100);
  const barColor = budgetPercentage >= 100 ? "bg-red-500" : budgetPercentage >= 90 ? "bg-orange-500" : budgetPercentage >= 80 ? "bg-yellow-500" : "bg-primary-500";

  return (
    <div className="card">
      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">{t("budget.monthlyBudget")}</h3>
      <div className="flex items-end justify-between mb-2">
        <span className="text-2xl font-bold text-gray-800 dark:text-gray-100">
          ₹{budgetUsed.toLocaleString("en-IN")}
        </span>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {t("common.of")} ₹{monthlyBudget.toLocaleString("en-IN")}
        </span>
      </div>
      <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5 mb-2">
        <div
          className={`h-2.5 rounded-full ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className={`text-xs ${budgetRemaining < 0 ? "text-red-600" : "text-gray-500 dark:text-gray-400"}`}>
        {budgetRemaining < 0
          ? `${t("budget.overBudget")} ₹${Math.abs(budgetRemaining).toLocaleString("en-IN")}`
          : `₹${budgetRemaining.toLocaleString("en-IN")} ${t("budget.remaining")} (${Math.round(budgetPercentage)}% ${t("budget.used")})`}
      </p>
    </div>
  );
};

export default BudgetCard;
