// src/components/Sidebar.tsx
import { useNavigate, useLocation } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: "/staff/list", label: "Staff", icon: "👨‍💼" },
    { path: "/stock-batches/list", label: "Stock", icon: "📦" },
   { path: "/storages", label: "Storage", icon: "🏢" },

    { path: "/summary", label: "Report", icon: "📊" },
  ];

  return (
    <div className="fixed top-0 left-0 h-screen w-[260px] flex flex-col justify-between shadow-lg bg-gradient-to-b from-[#065f46] via-[#047857] to-[#10b981] z-50">

      {/* Header */}
      <div className="p-6 border-b border-white/20 bg-black/20 text-center">
        <h2 className="text-white font-bold text-lg mb-1">COCOCHAIN</h2>
        <p className="text-green-100 text-sm">Warehouse & Inventory</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-5">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <div
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex items-center px-5 py-3 cursor-pointer text-gray-100 text-base transition-all border-l-4 ${
                isActive
                  ? "bg-black/30 border-l-green-400 text-white"
                  : "border-l-transparent hover:bg-black/20"
              }`}
            >
              <span className="mr-3 text-xl">{item.icon}</span>
              {item.label}
            </div>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="flex justify-center pb-5">
        <button
          onClick={() => console.log("Logging out...")}
          className="w-[200px] p-3 rounded-lg font-bold text-white bg-red-600 transition-colors hover:bg-red-800"
        >
          LOG OUT
        </button>
      </div>
    </div>
  );
}
