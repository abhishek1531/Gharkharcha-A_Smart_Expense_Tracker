import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FiDownload, FiFileText } from "react-icons/fi";
import MainLayout from "../layouts/MainLayout";
import ExpensePieChart from "../components/charts/ExpensePieChart";
import ExpenseBarChart from "../components/charts/ExpenseBarChart";
import ExpenseLineChart from "../components/charts/ExpenseLineChart";
import ExpenseWeeklyChart from "../components/charts/ExpenseWeeklyChart";
import dashboardService from "../services/dashboardService";
import expenseService from "../services/expenseService";
import { exportExpensesToCSV, exportExpensesToPDF } from "../utils/exportUtils";

const Reports = () => {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await dashboardService.getDashboardData();
        setData(res);
      } catch (err) {
        setError(err.response?.data?.message || t("common.reportsLoadFailed"));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Feature 6: Export to CSV
  const handleExportCSV = async () => {
    setExporting("csv");
    try {
      await exportExpensesToCSV();
    } catch (err) {
      alert(err.response?.data?.message || t("common.csvExportFailed"));
    } finally {
      setExporting("");
    }
  };

  // Feature 6: Export to PDF
  const handleExportPDF = async () => {
    setExporting("pdf");
    try {
      const expenses = await expenseService.getExpenses();
      exportExpensesToPDF(expenses, `${t("appName")} - ${t("sidebar.reports")}`, t);
    } catch (err) {
      alert(err.response?.data?.message || t("common.pdfExportFailed"));
    } finally {
      setExporting("");
    }
  };

  return (
    <MainLayout>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{t("sidebar.reports")}</h1>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleExportCSV} disabled={exporting === "csv"} className="btn-secondary flex items-center gap-2 text-sm">
            <FiDownload size={14} /> {exporting === "csv" ? "..." : t("buttons.exportCSV")}
          </button>
          <button onClick={handleExportPDF} disabled={exporting === "pdf"} className="btn-secondary flex items-center gap-2 text-sm">
            <FiFileText size={14} /> {exporting === "pdf" ? "..." : t("buttons.exportPDF")}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">{t("common.loading")}</p>
      ) : error ? (
        <p className="text-red-500 dark:text-red-400">{error}</p>
      ) : (
        <div className="space-y-5">
          <div className="card">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t("dashboard.spendingByCategory")} — {t("common.pieChartLabel")}</h3>
            <ExpensePieChart data={data.charts.pie} />
          </div>

          <div className="card">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t("dashboard.last6Months")} — {t("common.barChartLabel")}</h3>
            <ExpenseBarChart data={data.charts.bar} />
          </div>

          <div className="card">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t("dashboard.last7Days")} — {t("common.weeklyChartLabel")}</h3>
            <ExpenseWeeklyChart data={data.charts.weekly} />
          </div>

          <div className="card">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t("common.dailySpending")} — {t("common.lineChartLabel")}</h3>
            <ExpenseLineChart data={data.charts.line} />
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default Reports;
