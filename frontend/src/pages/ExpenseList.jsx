import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FiPlus, FiDownload, FiFileText } from "react-icons/fi";
import MainLayout from "../layouts/MainLayout";
import FilterBar from "../components/FilterBar";
import ExpenseCard from "../components/ExpenseCard";
import expenseService from "../services/expenseService";
import { exportExpensesToCSV, exportExpensesToPDF } from "../utils/exportUtils";
import useNotifications from "../hooks/useNotifications";

const ExpenseList = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState("");
  const [filters, setFilters] = useState({ search: "", category: "", month: "", sort: "latest" });

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.month) params.month = filters.month;
      if (filters.sort) params.sort = filters.sort;

      const data = await expenseService.getExpenses(params);
      setExpenses(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || t("common.expensesLoadFailed"));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    const debounce = setTimeout(() => fetchExpenses(), 300);
    return () => clearTimeout(debounce);
  }, [fetchExpenses]);

  const handleDelete = async (id) => {
    if (!window.confirm(t("common.confirmDeleteExpense"))) return;
    const target = expenses.find((e) => e._id === id);
    try {
      await expenseService.deleteExpense(id);
      setExpenses((prev) => prev.filter((e) => e._id !== id));
      addNotification({
        type: "warning",
        icon: "🗑️",
        message: t("notifications.expenseDeleted", { title: target?.title || "" }),
      });
    } catch (err) {
      alert(err.response?.data?.message || t("common.expenseDeleteFailed"));
    }
  };

  const handleEdit = (expense) => {
    navigate(`/expenses/edit/${expense._id}`);
  };

  // Feature 6: Export to CSV / PDF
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

  const handleExportPDF = () => {
    setExporting("pdf");
    try {
      exportExpensesToPDF(expenses, `${t("appName")} - ${t("sidebar.expenses")}`, t);
    } finally {
      setExporting("");
    }
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <MainLayout>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{t("sidebar.expenses")}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {expenses.length} {t("common.transactions")} • ₹{total.toLocaleString("en-IN")} {t("common.total")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleExportCSV} disabled={exporting === "csv"} className="btn-secondary flex items-center gap-2 text-sm">
            <FiDownload size={14} /> {exporting === "csv" ? "..." : t("buttons.exportCSV")}
          </button>
          <button onClick={handleExportPDF} disabled={exporting === "pdf"} className="btn-secondary flex items-center gap-2 text-sm">
            <FiFileText size={14} /> {exporting === "pdf" ? "..." : t("buttons.exportPDF")}
          </button>
          <button onClick={() => navigate("/expenses/add")} className="btn-primary flex items-center gap-2">
            <FiPlus size={16} /> {t("buttons.addExpense")}
          </button>
        </div>
      </div>

      <div className="mb-5">
        <FilterBar filters={filters} onChange={setFilters} />
      </div>

      {error && <p className="text-red-500 dark:text-red-400 mb-4">{error}</p>}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">{t("common.loading")}</p>
      ) : expenses.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 mb-3">{t("common.noExpensesFound")}</p>
          <button onClick={() => navigate("/expenses/add")} className="btn-primary">
            {t("common.addFirstExpense")}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {expenses.map((expense) => (
            <ExpenseCard key={expense._id} expense={expense} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </MainLayout>
  );
};

export default ExpenseList;
