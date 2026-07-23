import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import MainLayout from "../layouts/MainLayout";
import ExpenseForm from "../components/ExpenseForm";
import expenseService from "../services/expenseService";
import useNotifications from "../hooks/useNotifications";

const AddExpense = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data) => {
    setError("");
    setLoading(true);
    try {
      const created = await expenseService.createExpense({ ...data, amount: Number(data.amount) });
      addNotification({
        type: "success",
        icon: "➕",
        message: t("notifications.expenseAdded", { title: created.title }),
      });
      navigate("/expenses");
    } catch (err) {
      setError(err.response?.data?.message || t("common.expenseAddFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">{t("buttons.addExpense")}</h1>
        <div className="card">
          {error && <p className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-300 text-sm rounded-lg px-3 py-2 mb-4">{error}</p>}
          <ExpenseForm onSubmit={handleSubmit} submitLabel={t("buttons.addExpense")} loading={loading} />
        </div>
      </div>
    </MainLayout>
  );
};

export default AddExpense;
