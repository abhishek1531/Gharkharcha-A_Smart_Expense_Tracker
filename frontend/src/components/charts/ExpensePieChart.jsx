import React from "react";
import { useTranslation } from "react-i18next";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { CATEGORY_COLORS } from "../../constants/categories";
import { translateCategory } from "../../utils/translateOptions";

// Bug fix: the old chart used inline Pie labels (`label={...}`) which
// overlapped badly once there were more than 4-5 categories. This version
// removes inline labels entirely and replaces them with a responsive custom
// legend below the chart (category swatch + name + amount + %), so nothing
// ever overlaps regardless of how many categories there are.
const ExpensePieChart = ({ data }) => {
  const { t } = useTranslation();
  if (!data || data.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-10">{t("common.noExpenseData")}</p>;
  }

  const total = data.reduce((sum, d) => sum + d.amount, 0) || 1;
  const sorted = [...data].sort((a, b) => b.amount - a.amount);

  return (
    <div>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            dataKey="amount"
            nameKey="category"
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.category] || "#94a3b8"} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `₹${value.toLocaleString("en-IN")}`} />
        </PieChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 mt-3">
        {sorted.map((entry) => {
          const pct = ((entry.amount / total) * 100).toFixed(0);
          return (
            <div key={entry.category} className="flex items-center gap-2 text-sm min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: CATEGORY_COLORS[entry.category] || "#94a3b8" }}
              />
              <span className="text-gray-700 dark:text-gray-300 truncate flex-1">{translateCategory(t, entry.category)}</span>
              <span className="text-gray-500 dark:text-gray-400 shrink-0">
                ₹{entry.amount.toLocaleString("en-IN")} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExpensePieChart;
