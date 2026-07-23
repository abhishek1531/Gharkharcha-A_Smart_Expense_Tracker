import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FiDollarSign, FiCalendar, FiTarget, FiTrendingUp, FiTrendingDown, FiArrowUp, FiArrowDown } from "react-icons/fi";
import MainLayout from "../layouts/MainLayout";
import StatCard from "../components/StatCard";
import BudgetCard from "../components/BudgetCard";
import BudgetAlert from "../components/BudgetAlert";
import ExpensePieChart from "../components/charts/ExpensePieChart";
import ExpenseBarChart from "../components/charts/ExpenseBarChart";
import ExpenseWeeklyChart from "../components/charts/ExpenseWeeklyChart";
import dashboardService from "../services/dashboardService";
import useAuth from "../hooks/useAuth";
import useToast from "../hooks/useToast";
import useNotifications from "../hooks/useNotifications";
import { checkBudgetThresholds } from "../utils/budgetNotifications";
import { translateCategory } from "../utils/translateOptions";

const Dashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { addToast } = useToast();
  const { addNotification } = useNotifications();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await dashboardService.getDashboardData();
        setData(res);
        // Final Feature: Budget Notifications (50/80/90/100/exceeded)
        checkBudgetThresholds({
          percentage: res.budgetPercentage ?? 0,
          monthlyBudget: res.monthlyBudget || 0,
          remaining: res.budgetRemaining || 0,
          t,
          addToast,
          addNotification,
        });
      } catch (err) {
        setError(err.response?.data?.message || t("common.dashboardLoadFailed"));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <MainLayout>
        <p className="text-gray-500 dark:text-gray-400">{t("common.loading")}</p>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <p className="text-red-500 dark:text-red-400">{error}</p>
      </MainLayout>
    );
  }

  const monthlyBudget = data.monthlyBudget || 0;
  const budgetUsed = data.monthlyExpense || 0;
  const budgetPercentage = data.budgetPercentage ?? (monthlyBudget > 0 ? (budgetUsed / monthlyBudget) * 100 : 0);

  const trend = data.expenseTrend || { percentage: 0, direction: "flat" };
  const TrendIcon = trend.direction === "up" ? FiArrowUp : trend.direction === "down" ? FiArrowDown : FiTrendingUp;
  const trendColor = trend.direction === "up" ? "text-red-500" : trend.direction === "down" ? "text-green-600" : "text-gray-400";
  const trendLabel =
    trend.direction === "up" ? t("dashboard.trendUp") : trend.direction === "down" ? t("dashboard.trendDown") : t("dashboard.trendFlat");

  return (
    <MainLayout>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-1">
        {t("dashboard.welcome")}, {user?.name?.split(" ")[0]} 👋
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">{t("dashboard.subtitle")}</p>

      {/* Feature 3: Budget Alerts */}
      <BudgetAlert percentage={budgetPercentage} monthlyBudget={monthlyBudget} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-5 sm:mb-6">
        <StatCard label={t("dashboard.totalExpense")} value={`₹${data.totalExpense.toLocaleString("en-IN")}`} icon={FiDollarSign} />
        <StatCard label={t("dashboard.thisMonth")} value={`₹${data.monthlyExpense.toLocaleString("en-IN")}`} icon={FiCalendar} />
        <StatCard
          label={t("dashboard.budgetRemaining")}
          value={`₹${data.budgetRemaining.toLocaleString("en-IN")}`}
          icon={FiTarget}
          accent={data.budgetRemaining < 0 ? "text-red-600" : "text-primary-600"}
        />
        <StatCard label={t("dashboard.topCategory")} value={data.highestSpendingCategory ? translateCategory(t, data.highestSpendingCategory) : t("common.na")} icon={FiTrendingUp} />
      </div>

      {/* Feature 5: Advanced analytics stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-5 sm:mb-6">
        <StatCard
          label={t("dashboard.highestExpense")}
          value={data.highestExpense ? `₹${Number(data.highestExpense.amount).toLocaleString("en-IN")}` : t("common.na")}
          icon={FiTrendingUp}
        />
        <StatCard
          label={t("dashboard.lowestExpense")}
          value={data.lowestExpense ? `₹${Number(data.lowestExpense.amount).toLocaleString("en-IN")}` : t("common.na")}
          icon={FiTrendingDown}
        />
        <StatCard label={t("dashboard.avgDaily")} value={`₹${data.averageDailyExpense.toLocaleString("en-IN")}`} icon={FiCalendar} />
        <StatCard label={t("dashboard.avgMonthly")} value={`₹${data.averageMonthlyExpense.toLocaleString("en-IN")}`} icon={FiCalendar} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 mb-5 sm:mb-6">
        <div className="lg:col-span-1 space-y-3 sm:space-y-4">
          <BudgetCard
            monthlyBudget={monthlyBudget}
            budgetUsed={budgetUsed}
            budgetRemaining={data.budgetRemaining}
            budgetPercentage={Math.round(budgetPercentage * 100) / 100}
          />
          <div className="card">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t("dashboard.vsLastMonth")}</h3>
            <p className={`flex items-center gap-2 text-lg font-semibold ${trendColor}`}>
              <TrendIcon size={18} />
              {trend.percentage}% {trendLabel}
            </p>
          </div>
        </div>
        <div className="card lg:col-span-2 min-w-0">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t("dashboard.spendingByCategory")}</h3>
          <ExpensePieChart data={data.charts.pie} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mb-5 sm:mb-6">
        <div className="card min-w-0">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t("dashboard.last6Months")}</h3>
          <ExpenseBarChart data={data.charts.bar} />
        </div>
        <div className="card min-w-0">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t("dashboard.last7Days")}</h3>
          <ExpenseWeeklyChart data={data.charts.weekly} />
        </div>
      </div>

      <div className="card">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">{t("dashboard.recentTransactions")}</h3>
        {data.recentTransactions.length === 0 ? (
          <p className="text-sm text-gray-400">{t("dashboard.noTransactions")}</p>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {data.recentTransactions.map((tx) => (
              <div key={tx._id} className="flex justify-between items-center gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-gray-800 dark:text-gray-100 truncate">
                    {tx.title}
                    {tx.isRecurring && (
                      <span className="ml-2 text-[10px] uppercase tracking-wide text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950 px-1.5 py-0.5 rounded">
                        {t(`forms.${tx.recurringFrequency}`, { defaultValue: tx.recurringFrequency })}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {translateCategory(t, tx.category)} • {new Date(tx.date).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <span className="font-semibold text-gray-800 dark:text-gray-100 shrink-0">₹{tx.amount.toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Dashboard;
