import React from "react";
import { useTranslation } from "react-i18next";
import { FiEdit2, FiTrash2, FiRepeat } from "react-icons/fi";
import { CATEGORY_COLORS } from "../constants/categories";
import { translateCategory, translatePaymentMethod } from "../utils/translateOptions";

const ExpenseCard = ({ expense, onEdit, onDelete }) => {
  const { t, i18n } = useTranslation();
  const color = CATEGORY_COLORS[expense.category] || "#94a3b8";
  const frequencyLabel = t(`forms.${expense.recurringFrequency}`, { defaultValue: expense.recurringFrequency });

  return (
    <div className="card flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: color }}
        />
        <div className="min-w-0">
          <p className="font-medium text-gray-800 dark:text-gray-100 truncate flex items-center gap-2">
            {expense.title}
            {expense.isRecurring && (
              <span
                className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wide text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950 px-1.5 py-0.5 rounded shrink-0"
                title={`${t("common.recurringPrefix")}: ${frequencyLabel}`}
              >
                <FiRepeat size={10} /> {frequencyLabel}
              </span>
            )}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {translateCategory(t, expense.category)} • {translatePaymentMethod(t, expense.paymentMethod)} •{" "}
            {new Date(expense.date).toLocaleDateString("en-IN")}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="font-semibold text-gray-800 dark:text-gray-100">₹{expense.amount.toLocaleString("en-IN")}</span>
        <button
          onClick={() => onEdit(expense)}
          className="text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
          aria-label={t("common.editExpenseAria")}
        >
          <FiEdit2 size={16} />
        </button>
        <button
          onClick={() => onDelete(expense._id)}
          className="text-gray-400 hover:text-red-600"
          aria-label={t("common.deleteExpenseAria")}
        >
          <FiTrash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default ExpenseCard;
