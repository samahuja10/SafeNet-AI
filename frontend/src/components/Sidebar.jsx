import { NavLink, useNavigate } from "react-router-dom";
import {
  FaChartLine,
  FaUserShield,
  FaBell,
  FaMapMarkedAlt,
  FaRobot,
  FaExclamationTriangle,
  FaMoneyBillWave,
  FaCog,
  FaUser,
  FaSignOutAlt,
} from "react-icons/fa";
import { useApp } from "../context/AppContext";

export default function Sidebar() {
  const navigate = useNavigate();
  const { showToast } = useApp();

  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    showToast("Logged Out Successfully");

    navigate("/login");
  };

  const items = [
    { label: "Dashboard", path: "/dashboard", icon: <FaChartLine /> },
    { label: "Citizen Dashboard", path: "/citizen-dashboard", icon: <FaUser /> },
    { label: "Admin Dashboard", path: "/admin-dashboard", icon: <FaUserShield /> },
    { label: "Admin Analytics", path: "/admin-analytics", icon: <FaChartLine /> },
    { label: "Scam Analyzer", path: "/scam-analyzer", icon: <FaExclamationTriangle /> },
    { label: "AI Screenshot Analyzer", path: "/scam-screenshot-analyzer", icon: <FaExclamationTriangle /> },

    { label: "Currency Detector", path: "/currency-detector", icon: <FaMoneyBillWave /> },
    { label: "Crime Map", path: "/crime-map", icon: <FaMapMarkedAlt /> },
    { label: "Create Alert", path: "/create-alert", icon: <FaExclamationTriangle /> },
    { label: "Alerts", path: "/alerts", icon: <FaBell /> },
    { label: "Admin Alerts", path: "/admin-alerts", icon: <FaUserShield /> },
    { label: "AI Chatbot", path: "/chatbot", icon: <FaRobot /> },

    { label: "Profile", path: "/profile", icon: <FaUser /> },
    { label: "Settings", path: "/settings", icon: <FaCog /> },
  ];

  return (
    <aside className="glass hidden min-h-screen w-72 rounded-r-3xl p-5 lg:flex lg:flex-col">
      {/* Logo */}
      <div className="mb-8">
        <NavLink
  to={localStorage.getItem("token") ? "/dashboard" : "/"}
  className="block"
>
          <h2 className="text-2xl font-bold gradient-text">
            SafeNet AI
          </h2>

          <p className="text-sm text-slate-400">
            Platform Navigation
          </p>
        </NavLink>
      </div>


      {/* Logged In User */}
      <div className="mb-6 rounded-xl bg-blue-600/20 p-4">
        <p className="text-xs text-slate-400">
          Logged In As
        </p>

        <h3 className="font-semibold text-lg">
          {user?.name || "Guest"}
        </h3>

        <p className="text-sm text-slate-400">
          {user?.email}
        </p>
      </div>

      {/* Navigation */}
      <div className="flex-1 space-y-2">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-white/10"
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="mt-6 flex items-center justify-center gap-3 rounded-xl bg-red-600 px-4 py-3 font-medium text-white transition hover:bg-red-500"
      >
        <FaSignOutAlt />
        Logout
      </button>
    </aside>
  );
}