import { useEffect, useState } from "react";
import AlertGlassCard from "../components/AlertGlassCard";
import { getVerifiedAlerts } from "../services/alertService";
import { useApp } from "../context/AppContext";

export default function Alerts() {
  const { showToast } = useApp();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);
      try {
        const data = await getVerifiedAlerts();
        setAlerts(data?.alerts || []);
      } catch (err) {
        showToast(err?.message || "Failed to fetch alerts", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, [showToast]);

  return (
    <section className="section py-16">
      <h1 className="text-3xl font-bold">Citizen Alerts</h1>
      <p className="mt-2 text-slate-300">
        Verified scams reported by citizens. Stay alert.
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
          No verified alerts yet.
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {alerts.map((alert) => (
            <AlertGlassCard key={alert._id || alert.id} alert={alert} />
          ))}
        </div>
      )}
    </section>
  );
}

