import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const analyzeScamScreenshotImage = async (file) => {
  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("image", file);

  const res = await axios.post(
    `${API_BASE}/api/scam-analyzer/image`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    }
  );

  // backend returns: { scamProbability, riskLevel, ... }
  return res.data;
};

