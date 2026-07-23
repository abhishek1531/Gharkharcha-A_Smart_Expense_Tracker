import api from "./api";

// Get expenses with optional search/filter/sort params (Module 6)
const getExpenses = async (params = {}) => {
  const res = await api.get("/expenses", { params });
  return res.data;
};

const getExpenseById = async (id) => {
  const res = await api.get(`/expenses/${id}`);
  return res.data;
};

const createExpense = async (data) => {
  const res = await api.post("/expense", data);
  return res.data;
};

const updateExpense = async (id, data) => {
  const res = await api.put(`/expense/${id}`, data);
  return res.data;
};

const deleteExpense = async (id) => {
  const res = await api.delete(`/expense/${id}`);
  return res.data;
};

export default { getExpenses, getExpenseById, createExpense, updateExpense, deleteExpense };
