// src/pages/Dashboard.tsx
import DashboardSidebar from "./DashboardSidebar";
import DashboardCards from "./DashboardCards";

export default function Dashboard() {
  return (
    <div className="relative min-h-screen bg-[#E8F5E9]">
      {/* Sidebar */}
      <DashboardSidebar />

      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center gap-5 bg-white border-b border-gray-200 ml-[280px] p-4">
        <img
          src="/logo.jpeg"
          alt="Logo"
          className="w-[120px] h-[120px] rounded-lg ml-[70px]"
        />
        <div className="flex flex-col justify-start ml-[240px]">
          <h1 className="text-[50px] font-bold text-[#064e3b]">COCOCHAIN</h1>
          <h2 className="text-[25px] text-[#047857] mt-1">
            Warehouse and Inventory Management
          </h2>
        </div>
      </div>

      {/* Dashboard Cards */}
      <DashboardCards />
    </div>
  );
}
