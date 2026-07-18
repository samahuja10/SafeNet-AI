import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const sendMessage = async (text) => {
  const token = localStorage.getItem("token");

  const res = await axios.post(
    `${API_BASE}/api/chat`,
    { message: text },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return res.data;
};

