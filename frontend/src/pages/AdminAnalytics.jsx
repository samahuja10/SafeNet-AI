import { useEffect, useMemo, useState } from "react";
import {
  FaChartBar,
  FaExclamationTriangle,
  FaMoneyBillWave,
  FaShieldAlt,
} from "react-icons/fa";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import Loader from "../components/Loader";
import { useApp } from "../context/AppContext";
import AccessDenied from "./AccessDenied";
import { getAdminAnalytics } from "../services/adminAnalyticsService";

const COLORS = {
  blue: "#2563eb",
  cyan: "#06b6d4",
  violet: "#8b5cf6",
  emerald: "#10b981",
  amber: "#f59e0b",
  rose: "#f43f5e",
  slate: "#94a3b8",
};

const formatNumber = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString();
};

const StatSkeleton = ({ lines = 2 }) => {
  return (
    <div className="glass rounded-2xl p-6 cyber-card-hover skeleton-shimmer">
      <div className="h-4 w-2/5 bg-slate-200/50 rounded mb-3" />
      {[...Array(lines)].map((_, i) => (
        <div
          key={i}
          className="h-5 w-full bg-slate-200/40 rounded mb-2"
        />
      ))}
    </div>
  );
};

const GlassSectionSkeleton = () => {
  return (
    <div className="glass rounded-2xl p-6 cyber-card-hover skeleton-shimmer">
      <div className="h-5 w-1/3 bg-slate-200/50 rounded mb-4" />
      <div className="h-64 w-full bg-slate-200/40 rounded" />
    </div>
  );
};

export default function AdminAnalytics() {
  const { showToast, user } = useApp();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);

  const localUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  const isAdmin = (user?.role || localUser?.role) === "admin";


  const chartData = useMemo(() => {
    if (!analytics) return [];
    return analytics.reportsByMonth?.map((x) => ({
      name: x.name,
      reports: Number(x.reports ?? 0),
    })) || [];
  }, [analytics]);

  const alertsPieData = useMemo(() => {
    if (!analytics) return [];
    return [
      { name: "Verified", value: Number(analytics.verifiedAlerts ?? 0), color: COLORS.emerald },
      { name: "Pending", value: Number(analytics.pendingAlerts ?? 0), color: COLORS.amber },
    ];
  }, [analytics]);

  const fraudTypesPieData = useMemo(() => {
    if (!analytics) return [];
    const types = analytics.fraudTypes || [];
    return types.map((t, idx) => ({
      name: t.name || "Other",
      value: Number(t.value ?? 0),
      color:
        idx % 6 === 0
          ? COLORS.blue
          : idx % 6 === 1
            ? COLORS.cyan
            : idx % 6 === 2
              ? COLORS.violet
              : idx % 6 === 3
                ? COLORS.emerald
                : idx % 6 === 4
                  ? COLORS.amber
                  : COLORS.rose,
    }));
  }, [analytics]);

  useEffect(() => {
    const run = async () => {
      try {
        if (!isAdmin) {
          setAnalytics(null);
          setLoading(false);
          return;
        }

        setLoading(true);
        const data = await getAdminAnalytics();
        setAnalytics(data);
      } catch (err) {
        const message = err?.response?.data?.message || err?.message || "Failed to load admin analytics";
        showToast(message, "error");
      } finally {
        setLoading(false);
      }
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isAdmin) return <AccessDenied />;

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Admin Analytics</h1>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <GlassSectionSkeleton />
          <GlassSectionSkeleton />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <GlassSectionSkeleton />
          <GlassSectionSkeleton />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <GlassSectionSkeleton />
          <GlassSectionSkeleton />
        </div>

        <div className="pt-4">
          <Loader />
        </div>
      </div>
    );
  }

  const totalUsers = analytics?.totalUsers ?? 0;
  const totalReports = analytics?.totalReports ?? 0;
  const totalAlerts = analytics?.totalAlerts ?? 0;
  const totalAmountLost = analytics?.totalAmountLost ?? 0;

  const recentReports = analytics?.recentReports || [];
  const recentAlerts = analytics?.recentAlerts || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Admin Analytics</h1>
          <p className="mt-1 text-slate-400">
            Fraud insights, alert verification status, and recent activity.
          </p>
        </div>
      </div>

      {/* Top statistics cards */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <div className="glass rounded-2xl p-6 cyber-card-hover">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-300">Total Users</p>
              <h3 className="mt-2 text-3xl font-bold gradient-text">
                {formatNumber(totalUsers)}
              </h3>
            </div>
            <FaShieldAlt className="text-blue-400 text-2xl" />
          </div>
        </div>

        <div className="glass rounded-2xl p-6 cyber-card-hover">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-300">Fraud Reports</p>
              <h3 className="mt-2 text-3xl font-bold gradient-text">
                {formatNumber(totalReports)}
              </h3>
            </div>
            <FaExclamationTriangle className="text-violet-400 text-2xl" />
          </div>
        </div>

        <div className="glass rounded-2xl p-6 cyber-card-hover">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-300">Alerts</p>
              <h3 className="mt-2 text-3xl font-bold gradient-text">
                {formatNumber(totalAlerts)}
              </h3>
            </div>
            <FaChartBar className="text-cyan-400 text-2xl" />
          </div>
        </div>

        <div className="glass rounded-2xl p-6 cyber-card-hover">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-300">Amount Lost</p>
              <h3 className="mt-2 text-3xl font-bold gradient-text">
                ₹ {formatNumber(totalAmountLost)}
              </h3>
            </div>
            <FaMoneyBillWave className="text-amber-400 text-2xl" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6 cyber-card-hover">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Reports Per Month</h2>
          </div>
          <div className="h-80 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Bar dataKey="reports" fill={COLORS.blue} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 cyber-card-hover">
          <h2 className="text-xl font-semibold">Alert Status</h2>
          <div className="h-80 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip />
                <Legend />
                <Pie
                  data={alertsPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={95}
                  stroke="rgba(255,255,255,0.2)"
                >
                  {alertsPieData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6 cyber-card-hover lg:col-span-2">
          <h2 className="text-xl font-semibold">Fraud Types</h2>
          <div className="h-80 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip />
                <Legend />
                <Pie
                  data={fraudTypesPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={95}
                  stroke="rgba(255,255,255,0.2)"
                >
                  {fraudTypesPieData.map((entry, idx) => (
                    <Cell key={`fraud-cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6 cyber-card-hover">
          <h2 className="text-xl font-semibold">Latest 5 Reports</h2>
          <div className="mt-4 space-y-3">
            {recentReports.length === 0 ? (
              <p className="text-slate-400">No reports found.</p>
            ) : (
              recentReports.map((r) => (
                <div
                  key={r._id}
                  className="rounded-xl border border-white/10 bg-white/5 p-4 cyber-card-hover"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-300">{r.title || "Untitled"}</p>
                      <p className="text-xs text-slate-400">
                        {r.scamType ? `Type: ${r.scamType}` : "Type: -"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">
                        {r.status ? `Status: ${r.status}` : "Status: -"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {r.createdAt ? new Date(r.createdAt).toLocaleString() : ""}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass rounded-2xl p-6 cyber-card-hover">
          <h2 className="text-xl font-semibold">Latest 5 Alerts</h2>
          <div className="mt-4 space-y-3">
            {recentAlerts.length === 0 ? (
              <p className="text-slate-400">No alerts found.</p>
            ) : (
              recentAlerts.map((a) => (
                <div
                  key={a._id}
                  className="rounded-xl border border-white/10 bg-white/5 p-4 cyber-card-hover"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-300">{a.title || "Untitled"}</p>
                      <p className="text-xs text-slate-400">
                        {a.scamType ? `Type: ${a.scamType}` : "Type: -"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">
                        {a.isVerified ? "Verified" : "Pending"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {a.createdAt ? new Date(a.createdAt).toLocaleString() : ""}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

