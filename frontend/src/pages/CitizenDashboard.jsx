import { FaShieldAlt, FaBell, FaFileAlt, FaRobot } from "react-icons/fa";
import StatCard from "../components/StatCard";
import ReportCard from "../components/ReportCard";
import alerts from "../data/alerts.json";
import reports from "../data/reports.json";

export default function CitizenDashboard() {
  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold gradient-text">
          Citizen Dashboard
        </h1>

        <p className="mt-3 text-slate-400">
          Welcome back! Here's an overview of your cyber safety activities.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Reports Submitted"
          value="12"
          subtitle="Total fraud reports"
          icon={<FaFileAlt />}
        />

        <StatCard
          title="Threat Alerts"
          value="8"
          subtitle="Nearby alerts"
          icon={<FaBell />}
        />

        <StatCard
          title="AI Scans"
          value="31"
          subtitle="Scam analyses"
          icon={<FaRobot />}
        />

        <StatCard
          title="Safety Score"
          value="96%"
          subtitle="Excellent"
          icon={<FaShieldAlt />}
        />
      </div>

      {/* Recent Reports */}
      <div className="glass rounded-3xl p-6">
        <h2 className="mb-6 text-2xl font-semibold">
          Recent Reports
        </h2>

        <div className="grid gap-5">
          {reports.slice(0, 3).map((report) => (
            <ReportCard
              key={report.id}
              report={report}
            />
          ))}
        </div>
      </div>

      {/* Latest Alerts */}
      <div className="glass rounded-3xl p-6">
        <h2 className="mb-6 text-2xl font-semibold">
          Latest Alerts
        </h2>

        <div className="space-y-5">
          {alerts.slice(0, 3).map((alert) => (
            <div
              key={alert.id}
              className="rounded-xl border border-white/10 bg-white/5 p-5"
            >
              <h3 className="font-semibold">
                {alert.title}
              </h3>

              <p className="mt-2 text-slate-300">
                {alert.description}
              </p>

              <span className="mt-3 inline-block text-sm text-blue-400">
                {alert.category}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}