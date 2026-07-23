import React from "react";
import { useTranslation } from "react-i18next";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import useTheme from "../../hooks/useTheme";

// Feature 5: Advanced Analytics - Weekly Expense Chart (last 7 days)
const ExpenseWeeklyChart = ({ data }) => {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  if (!data || data.length === 0) {
    return <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-10">{t("common.noExpenseData")}</p>;
  }

  const axisColor = isDark ? "#9ca3af" : "#6b7280";
  const gridColor = isDark ? "#374151" : "#e5e7eb";

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
        <XAxis dataKey="day" tick={{ fontSize: 12, fill: axisColor }} stroke={gridColor} />
        <YAxis tick={{ fontSize: 12, fill: axisColor }} stroke={gridColor} />
        <Tooltip
          formatter={(value) => `₹${value.toLocaleString("en-IN")}`}
          contentStyle={
            isDark
              ? { backgroundColor: "#1f2937", border: "1px solid #374151", color: "#f3f4f6" }
              : { backgroundColor: "#ffffff", border: "1px solid #e5e7eb", color: "#111827" }
          }
          labelStyle={{ color: isDark ? "#f3f4f6" : "#111827" }}
        />
        <Bar dataKey="total" fill="#3b82f6" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ExpenseWeeklyChart;
