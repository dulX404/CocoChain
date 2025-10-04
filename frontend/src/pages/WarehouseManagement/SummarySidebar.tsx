// frontend/src/components/SummarySidebar.tsx
import { useNavigate, useLocation } from "react-router-dom";

export default function SummarySidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Menu items for Summary Sidebar (report menu removed)
  const menuItems = [
    { path: "/summary", label: "Summary Dashboard", icon: "📊" },
  ];

  return (
    <div className="fixed top-0 left-0 h-screen w-64 bg-gradient-to-b from-green-900 via-green-800 to-green-500 shadow-lg flex flex-col justify-between z-50">
      {/* Header */}
      <div className="p-6 border-b border-white/20 bg-black/20 text-center">
        <h2 className="text-white font-bold text-lg">Summary</h2>
        <p className="text-green-100 text-sm mt-1">COCOCHAIN</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-5 flex flex-col gap-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <div
              key={item.path}
              className={`flex items-center px-5 py-3 cursor-pointer text-white transition-all border-l-4 ${
                isActive
                  ? "bg-black/30 border-l-green-400"
                  : "border-l-transparent hover:bg-black/20"
              }`}
              onClick={() => navigate(item.path)}
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      {/* Back Button */}
      <div className="flex justify-center mb-9">
        <button
          onClick={() => navigate("/warehouse")}
          className="w-36 py-3 rounded-lg font-bold text-white bg-yellow-500 hover:bg-yellow-400 transition-colors"
        >
          BACK
        </button>
      </div>
    </div>
  );
}
