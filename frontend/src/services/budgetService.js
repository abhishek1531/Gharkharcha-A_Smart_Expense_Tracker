import api from "./api";

const getBudget = async () => {
  const res = await api.get("/budget");
  return res.data;
};

const updateBudget = async (monthlyBudget) => {
  const res = await api.put("/budget", { monthlyBudget });
  return res.data;
};

export default { getBudget, updateBudget };
