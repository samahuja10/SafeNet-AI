import { Routes, Route } from "react-router-dom";
import AdminAnalytics from "../pages/AdminAnalytics";

import ProtectedRoute from "../components/ProtectedRoute";

import MainLayout from "../layout/MainLayout";
import DashboardLayout from "../layout/DashboardLayout";

import Home from "../pages/Home";
import About from "../pages/About";
import Features from "../pages/Features";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";

import Dashboard from "../pages/Dashboard";
import CitizenDashboard from "../pages/CitizenDashboard";
import AdminDashboard from "../pages/AdminDashboard";

import ScamAnalyzer from "../pages/ScamAnalyzer";
import ScamScreenshotAnalyzer from "../pages/ScamScreenshotAnalyzer";


import CurrencyDetector from "../pages/CurrencyDetector";
import FraudReport from "../pages/FraudReport";
import MyReports from "../pages/MyReports";

import CrimeMap from "../pages/CrimeMap";
import CrimeMapPage from "../pages/Map";




import Alerts from "../pages/Alerts";
import CreateAlert from "../pages/CreateAlert";
import AdminAlerts from "../pages/AdminAlerts";
import CyberAwareness from "../pages/CyberAwareness";

import Articles from "../pages/Articles";
import Chatbot from "../pages/Chatbot";
import Notifications from "../pages/Notifications";
import Profile from "../pages/Profile";
import Settings from "../pages/Settings";
import Contact from "../pages/Contact";
import NotFound from "../pages/NotFound";

export default function AppRoutes() {
  return (
    <Routes>

      {/* Public Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Features />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/cyber-awareness" element={<CyberAwareness />} />
        <Route path="/articles" element={<Articles />} />
        <Route path="/contact" element={<Contact />} />
      </Route>

      {/* Protected Routes */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/citizen-dashboard"
          element={<CitizenDashboard />}
        />

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin-analytics"
          element={<AdminAnalytics />}
        />


        <Route
          path="/scam-analyzer"
          element={<ScamAnalyzer />}
        />

        <Route
          path="/scam-screenshot-analyzer"
          element={<ScamScreenshotAnalyzer />}
        />


        <Route
          path="/currency-detector"
          element={<CurrencyDetector />}
        />

        <Route
          path="/fraud-report"
          element={<FraudReport />}
        />

        <Route
          path="/create-alert"
          element={<CreateAlert />}
        />

        <Route
          path="/admin-alerts"
          element={<AdminAlerts />}
        />


        <Route
          path="/my-reports"
          element={<MyReports />}
        />

        {/* (Optional/Additive) Report Details page (currently not wired) */}
        {/* <Route path="/reports/:id" element={<ReportDetails />} /> */}


        <Route
          path="/crime-map"
          element={<CrimeMapPage />}
        />


        <Route
          path="/chatbot"
          element={<Chatbot />}
        />

        <Route
          path="/notifications"
          element={<Notifications />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/settings"
          element={<Settings />}
        />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />

    </Routes>
  );
}