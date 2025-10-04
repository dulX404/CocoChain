import React from "react";

const FinanceDashboard: React.FC = () => {

  const cards = [
    {
      path: "/finance/payrolls",
      title: "Payrolls",
      description: "View all payroll records",
      gradient: "from-emerald-600 to-teal-600",
      icon: "💰"
    },
    {
      path: "/finance/payrolls/add",
      title: "Add Payroll",
      description: "Add a new payroll entry",
      gradient: "from-green-600 to-emerald-600",
      icon: "➕"
    },
    {
      path: "/finance/refunds",
      title: "Refund Requests",
      description: "Submit new refund requests",
      gradient: "from-teal-600 to-cyan-600",
      icon: "↩️"
    },
    {
      path: "/finance/refunds/manage",
      title: "Manage Refunds",
      description: "View and approve refunds",
      gradient: "from-emerald-700 to-green-700",
      icon: "✓"
    },
    {
      path: "/finance/payrolls/employee",
      title: "Employee Salary",
      description: "Manage employee compensation",
      gradient: "from-green-500 to-emerald-500",
      icon: "👤"
    },
    {
      path: "/finance/payment",
      title: "Checkout",
      description: "Process payments securely",
      gradient: "from-teal-700 to-emerald-700",
      icon: "💳"
    },
    {
      path: "/finance/payment/list",
      title: "Payment History",
      description: "View all payment transactions",
      gradient: "from-emerald-800 to-teal-800",
      icon: "📋"
    }
  ];



  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white py-12 px-8 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold mb-3">Finance Dashboard</h1>
          <p className="text-emerald-100 text-lg">Manage your financial operations efficiently</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-12">
        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-emerald-600">
            <div className="text-gray-600 text-sm font-medium mb-1">Total Payrolls</div>
            <div className="text-3xl font-bold text-emerald-700">245</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-teal-600">
            <div className="text-gray-600 text-sm font-medium mb-1">Pending Refunds</div>
            <div className="text-3xl font-bold text-teal-700">12</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-600">
            <div className="text-gray-600 text-sm font-medium mb-1">Monthly Revenue</div>
            <div className="text-3xl font-bold text-green-700">$42.5K</div>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cards.map((card, index) => (
            <a
              key={index}
              href={card.path}
              className={`group relative overflow-hidden bg-gradient-to-br ${card.gradient} rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer block`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              
              <div className="relative p-8 text-white">
                <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                  {card.icon}
                </div>
                <h3 className="text-2xl font-bold mb-2">{card.title}</h3>
                <p className="text-white/90 text-sm leading-relaxed">{card.description}</p>
                
                <div className="mt-6 flex items-center text-white/80 group-hover:text-white transition-colors">
                  <span className="text-sm font-medium">Access</span>
                  <span className="ml-2 transform group-hover:translate-x-2 transition-transform">→</span>
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* Quick Actions Section */}
        <div className="mt-12 bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition-colors shadow-md hover:shadow-lg">
              Generate Report
            </button>
            <button className="px-6 py-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold transition-colors shadow-md hover:shadow-lg">
              Export Data
            </button>
            <button className="px-6 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-colors shadow-md hover:shadow-lg">
              Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceDashboard;