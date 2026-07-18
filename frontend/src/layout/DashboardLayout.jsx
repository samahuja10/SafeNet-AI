import Sidebar from "../components/Sidebar";
import Toast from "../components/Toast";
import { Outlet } from "react-router-dom";

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1 p-4 md:p-6 lg:p-8">
        <Outlet />
      </div>

      <Toast />
    </div>
  );
}