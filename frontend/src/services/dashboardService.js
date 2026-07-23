import api from "./api";

const getDashboardData = async () => {
  const res = await api.get("/dashboard");
  return res.data;
};

export default { getDashboardData };
