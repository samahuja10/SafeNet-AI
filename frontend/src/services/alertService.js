const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";



const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token ? `Bearer ${token}` : "",
  };
};

export const createAlert = async (formData) => {
  const res = await fetch(`${API_BASE}/api/alerts`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
    },
    body: formData,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Failed to create alert");
  }

  return data;
};

export const getVerifiedAlerts = async () => {
  const res = await fetch(`${API_BASE}/api/alerts`, {
    method: "GET",
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Failed to fetch alerts");
  }

  return data;
};

export const getAdminAlerts = async () => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  if (!token || user?.role !== "admin") {
    // Normal users must never call this.
    throw new Error("Access Denied");
  }

  const res = await fetch(`${API_BASE}/api/alerts/admin`, {
    method: "GET",
    headers: {
      ...getAuthHeaders(),
    },
  });


  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Failed to fetch admin alerts");
  }

  return data;
};

export const verifyAlert = async (id) => {
  const res = await fetch(`${API_BASE}/api/alerts/${id}/verify`, {
    method: "PUT",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Failed to verify alert");
  }

  return data;
};

export const deleteAlert = async (id) => {
  const res = await fetch(`${API_BASE}/api/alerts/${id}`, {
    method: "DELETE",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Failed to delete alert");
  }

  return data;
};

