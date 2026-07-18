import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import AlertGlassCard from "../components/AlertGlassCard";
import AccessDenied from "./AccessDenied";
import {
  deleteAlert,
  getAdminAlerts,
  verifyAlert,
} from "../services/alertService";

export default function AdminAlerts() {
  const { showToast, user } = useApp();

  // Only admin should access. If user is not loaded yet, keep it quiet (avoid request loops).
  if (!user) {
    return null;
  }

  if (user?.role !== "admin") {
    return <AccessDenied />;
  }


  const [alerts, setAlerts] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const data = await getAdminAlerts();
        setAlerts(data?.alerts || []);
      } catch (err) {
        showToast(err?.message || "Failed to fetch alerts", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [showToast]);

  const handleVerify = async (id) => {
    try {
      await verifyAlert(id);
      setAlerts((prev) =>
        prev.map((a) => (a._id === id || a.id === id ? { ...a, isVerified: true } : a))
      );
      showToast("Alert verified");
    } catch (err) {
      showToast(err?.message || "Failed to verify alert", "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAlert(id);
      setAlerts((prev) => prev.filter((a) => a._id !== id && a.id !== id));
      showToast("Alert deleted");
    } catch (err) {
      showToast(err?.message || "Failed to delete alert", "error");
    }
  };

  return (
    <section className="section py-16">
      <h1 className="text-3xl font-bold">Admin Alerts</h1>
      <p className="mt-2 text-slate-300">
        Verify or remove citizen-submitted fraud alerts.
      </p>

      {loading ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass rounded-2xl p-5 skeleton-shimmer">
              <div className="h-48 w-full bg-white/10 mb-4" />
              <div className="h-5 bg-white/10 w-2/3 mb-2" />
              <div className="h-4 bg-white/10 w-full mb-2" />
              <div className="h-4 bg-white/10 w-1/2" />
            </div>
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="mt-10 glass p-8 text-slate-300 rounded-2xl">
          No alerts found.
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {alerts.map((alert) => (
            <AlertGlassCard
              key={alert._id || alert.id}
              alert={alert}
              showVerifyActions
              onVerify={handleVerify}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}

