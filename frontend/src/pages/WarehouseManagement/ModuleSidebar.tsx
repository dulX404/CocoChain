// src/components/ModuleSidebar.tsx
import { useNavigate, useLocation } from "react-router-dom";

type ModuleSidebarProps = {
  module: "staff" | "stock" | "warehouse";
};

export default function ModuleSidebar({ module }: ModuleSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const menu = {
    staff: [
      { name: "View Staff", path: "/staff/list", icon: "👨‍💼" },
      { name: "Add Staff", path: "/staff/add", icon: "➕" },
    ],
    stock: [
      { name: "View Stock", path: "/stock-batches/list", icon: "📦" },
      { name: "Add Stock", path: "/stock-batches/add", icon: "➕" },
    ],
   warehouse: [{ name: "Manage Storage", path: "/storages", icon: "🏢" }],

  };

  return (
    <div className="fixed top-0 left-0 h-screen w-[260px] flex flex-col justify-between shadow-lg bg-gradient-to-b from-[#065f46] via-[#047857] to-[#10b981] z-50">
      
      {/* Header */}
      <div className="p-6 border-b border-white/20 bg-black/20 text-center">
        <h2 className="text-white font-bold text-lg mb-1">
          {module.charAt(0).toUpperCase() + module.slice(1)} Management
        </h2>
        <p className="text-green-100 text-sm">COCOCHAIN</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-5">
        {menu[module].map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <div
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`flex items-center px-5 py-3 cursor-pointer text-gray-100 text-base transition-all border-l-4 ${
                isActive
                  ? "bg-black/30 border-l-green-400 text-white"
                  : "border-l-transparent hover:bg-black/20"
              }`}
            >
              <span className="mr-3 text-xl">{item.icon}</span>
              {item.name}
            </div>
          );
        })}
      </nav>

      {/* Back Button */}
      <div className="flex justify-center pb-5">
        <button
          onClick={() => navigate("/warehouse")}
          className="w-[150px] p-3 rounded-lg font-bold text-white bg-yellow-500 transition-colors hover:bg-yellow-400"
        >
          BACK
        </button>
      </div>
    </div>
  );
}
