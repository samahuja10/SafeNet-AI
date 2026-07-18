import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const getAdminAnalytics = async () => {
  const token = localStorage.getItem("token");

  const res = await axios.get(`${API_BASE}/api/admin/analytics`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data;
};

