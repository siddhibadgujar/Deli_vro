import { Navigate, Outlet } from "react-router-dom";
import { useState } from "react";
import DashboardSidebar from "../components/DashboardSidebar";
import DashboardMobileNav from "../components/DashboardMobileNav";

export default function Dashboard() {
  const [user] = useState(() => JSON.parse(localStorage.getItem("user")));
  const [token] = useState(() => localStorage.getItem("token"));

  if (!user || user.role !== "restaurant" || !token) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex bg-slate-100">

      {/* DESKTOP SIDEBAR */}
      <div className="hidden md:block w-64">
        <DashboardSidebar />
      </div>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-6 pb-20 md:pb-6">
        <Outlet />
      </main>

      {/* MOBILE BOTTOM NAV */}
      <div className="md:hidden fixed bottom-0 w-full">
        <DashboardMobileNav />
      </div>

    </div>
  );
}