import { createContext, useContext, useMemo, useState, useEffect } from "react";
import alertsData from "../data/alerts.json";
import reportsData from "../data/reports.json";
import chatHistoryData from "../data/chatHistory.json";
import currencyScansData from "../data/currencyScans.json";
import scamHistoryData from "../data/scamHistory.json";

const AppContext = createContext();

export function AppProvider({ children }) {
  // Load logged-in user from localStorage
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Keep Context and localStorage in sync
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  const [alerts, setAlerts] = useState(alertsData);
  const [reports, setReports] = useState(reportsData);
  const [chatMessages, setChatMessages] = useState(chatHistoryData);
  const [currencyScans, setCurrencyScans] = useState(currencyScansData);
  const [scamHistory, setScamHistory] = useState(scamHistoryData);

  const NOTIF_KEY = 'notifications'

  const defaultNotifications = [
    {
      id: 1,
      type: 'Fraud Report Submitted',
      title: 'Fraud Report Submitted',
      description: 'Your fraud report has been submitted successfully.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      read: false,
    },
    {
      id: 2,
      type: 'Report Status Updated',
      title: 'Report Status Updated',
      description: 'Your fraud report is now under review.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      read: true,
    },
  ]

  const [notifications, setNotifications] = useState(() => {
    try {
      const raw = localStorage.getItem(NOTIF_KEY)
      if (!raw) return defaultNotifications
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return defaultNotifications
      return parsed
    } catch {
      return defaultNotifications
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications || []))
    } catch {
      // ignore
    }
  }, [notifications])


  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const showToast = (message, type = "success") => {
    setToast({
      show: true,
      message,
      type,
    });

    setTimeout(() => {
      setToast({
        show: false,
        message: "",
        type: "success",
      });
    }, 2500);
  };

  const value = useMemo(
    () => ({
      user,
      setUser,

      alerts,
      setAlerts,

      reports,
      setReports,

      chatMessages,
      setChatMessages,

      currencyScans,
      setCurrencyScans,

      scamHistory,
      setScamHistory,

      notifications,
      setNotifications,

      toast,
      showToast,
    }),
    [
      user,
      alerts,
      reports,
      chatMessages,
      currencyScans,
      scamHistory,
      notifications,
      toast,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);