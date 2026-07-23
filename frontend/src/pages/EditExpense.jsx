import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import MainLayout from "../layouts/MainLayout";
import ExpenseForm from "../components/ExpenseForm";
import expenseService from "../services/expenseService";
import useNotifications from "../hooks/useNotifications";

const EditExpense = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const [expense, setExpense] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchExpense = async () => {
      try {
        const data = await expenseService.getExpenseById(id);
        setExpense(data);
      } catch (err) {
        setError(err.response?.data?.message || t("common.expenseLoadFailed"));
      } finally {
        setFetching(false);
      }
    };
    fetchExpense();
  }, [id]);

  const handleSubmit = async (data) => {
    setError("");
    setLoading(true);
    try {
      const updated = await expenseService.updateExpense(id, { ...data, amount: Number(data.amount) });
      addNotification({
        type: "info",
        icon: "✏️",
        message: t("notifications.expenseUpdated", { title: updated.title }),
      });
      navigate("/expenses");
    } catch (err) {
      setError(err.response?.data?.message || t("common.expenseUpdateFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">{t("buttons.updateExpense")}</h1>
        <div className="card">
          {error && <p className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-300 text-sm rounded-lg px-3 py-2 mb-4">{error}</p>}
          {fetching ? (
            <p className="text-gray-500 dark:text-gray-400">{t("common.loading")}</p>
          ) : expense ? (
            <ExpenseForm defaultValues={expense} onSubmit={handleSubmit} submitLabel={t("buttons.updateExpense")} loading={loading} />
          ) : null}
        </div>
      </div>
    </MainLayout>
  );
};

export default EditExpense;
