import React from 'react';
import { useNavigate } from 'react-router-dom';
import FarmerNavBar from '../../../components/FarmerNavbar';
import { DollarSign, Package, ShoppingBag, TrendingUp, ArrowRight } from 'lucide-react';

const FarmerDashboard: React.FC = () => {
  const navigate = useNavigate();

  const dashboardCards = [
    {
      title: 'Finance Tracker',
      description: 'Track your income, expenses, and monthly profit',
      icon: DollarSign,
      color: 'from-green-500 to-green-600',
      path: '/users/finance', // ← FIXED PATH
      stats: 'View detailed reports'
    },
    {
      title: 'My Listings',
      description: 'Manage your product listings and inventory',
      icon: ShoppingBag,
      color: 'from-blue-500 to-blue-600',
      path: '/users/my-listings',
      stats: 'Create & edit listings'
    },
    {
      title: 'Orders',
      description: 'View and manage your orders',
      icon: Package,
      color: 'from-purple-500 to-purple-600',
      path: '/users/orders',
      stats: 'Track order status'
    },
    {
      title: 'Analytics',
      description: 'View sales reports and insights',
      icon: TrendingUp,
      color: 'from-orange-500 to-orange-600',
      path: '/users/analytics',
      stats: 'Performance metrics'
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <FarmerNavBar />

      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl shadow-lg p-8 text-white">
            <h1 className="text-3xl font-bold mb-2">Welcome to Your Farmer Dashboard</h1>
            <p className="text-green-100 text-lg">
              Manage your farm business, track finances, and grow your success with CocoChain
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dashboardCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.path}
                    onClick={() => navigate(card.path)}
                    className="group cursor-pointer border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 hover:scale-105"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-lg bg-gradient-to-br ${card.color} text-white`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-green-600 transition-colors" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{card.title}</h3>
                    <p className="text-sm text-gray-600 mb-3">{card.description}</p>
                    <div className="text-xs text-gray-500">{card.stats}</div>
                  </div>
                );
              })}
            </div>
          </div>

        
        </div>
      </div>
    </div>
  );
};

export default FarmerDashboard;