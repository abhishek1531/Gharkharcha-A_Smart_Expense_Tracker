import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import MainLayout from "../layouts/MainLayout";
import BudgetCard from "../components/BudgetCard";
import BudgetAlert from "../components/BudgetAlert";
import budgetService from "../services/budgetService";
import useAuth from "../hooks/useAuth";
import useToast from "../hooks/useToast";
import useNotifications from "../hooks/useNotifications";
import { checkBudgetThresholds } from "../utils/budgetNotifications";

const Budget = () => {
  const { t } = useTranslation();
  const { updateUserBudget } = useAuth();
  const { addToast } = useToast();
  const { addNotification } = useNotifications();
  const [budget, setBudget] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchBudget = async () => {
    try {
      const data = await budgetService.getBudget();
      setBudget(data);
      setInputValue(data.monthlyBudget || "");
      checkBudgetThresholds({
        percentage: data.budgetPercentage ?? 0,
        monthlyBudget: data.monthlyBudget || 0,
        remaining: data.budgetRemaining || 0,
        t,
        addToast,
        addNotification,
      });
    } catch (err) {
      setError(err.response?.data?.message || t("common.budgetLoadFailed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudget();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await budgetService.updateBudget(Number(inputValue));
      updateUserBudget(res.monthlyBudget);
      setMessage(t("alerts.budgetUpdated"));
      fetchBudget();
    } catch (err) {
      setError(err.response?.data?.message || t("common.budgetUpdateFailed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">{t("budget.title")}</h1>

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">{t("common.loading")}</p>
      ) : (
        <>
          {/* Feature 3: Budget Alerts */}
          <BudgetAlert percentage={budget.budgetPercentage} monthlyBudget={budget.monthlyBudget} />

          <div className="grid md:grid-cols-2 gap-5">
            <BudgetCard
              monthlyBudget={budget.monthlyBudget}
              budgetUsed={budget.budgetUsed}
              budgetRemaining={budget.budgetRemaining}
              budgetPercentage={budget.budgetPercentage}
            />

            <div className="card">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">{t("budget.setMonthlyBudget")}</h3>
              {message && <p className="bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 text-sm rounded-lg px-3 py-2 mb-4">{message}</p>}
              {error && <p className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-300 text-sm rounded-lg px-3 py-2 mb-4">{error}</p>}
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("budget.amount")}</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-field mt-1"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="e.g. 15000"
                    required
                  />
                </div>
                <button type="submit" disabled={saving} className="btn-primary w-full">
                  {saving ? t("buttons.saving") : t("buttons.save")}
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </MainLayout>
  );
};

export default Budget;
