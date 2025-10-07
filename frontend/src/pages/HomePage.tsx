import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, ShoppingBag, Warehouse, DollarSign, Truck, Leaf } from "lucide-react";

const HomePage: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => setIsLoaded(true), 100);
  }, []);

  const Logo = () => (
    <div className="w-16 h-16 flex items-center justify-center mb-4">
      <img
        src="/logo.png"
        alt="CocoChain Logo"
        className="w-full h-full object-contain drop-shadow-lg"
      />
    </div>
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50 relative overflow-hidden">
      {/* Subtle Background Elements */}
      <div className="absolute inset-0 overflow-hidden opacity-30">
        <div className="absolute top-20 left-20 w-72 h-72 bg-green-100 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-100 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-slate-100 rounded-full blur-3xl"></div>
      </div>

      {/* Floating Leaves */}
      <div className="absolute inset-0 pointer-events-none">
        <Leaf className="absolute top-20 left-10 w-6 h-6 text-green-200 animate-pulse" />
        <Leaf className="absolute top-40 right-20 w-4 h-4 text-emerald-200 animate-pulse delay-1000" />
        <Leaf className="absolute bottom-40 left-1/4 w-5 h-5 text-green-300 animate-pulse delay-2000" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6">
        {/* Header Section */}
        <div className={`text-center mb-12 transform transition-all duration-1000 ${isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'}`}>
          <Logo />
          <h1 className="text-5xl font-bold text-green-800 mb-4 tracking-tight">
            Welcome to CocoChain
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-green-400 to-emerald-500 mx-auto rounded-full mb-4"></div>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Comprehensive coconut supply chain management platform
          </p>
        </div>

        {/* Navigation Buttons */}
        <div className={`flex flex-wrap justify-center gap-6 transform transition-all duration-1000 delay-300 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>

          <button
            className="group bg-white hover:bg-green-50 text-green-700 hover:text-green-800 px-8 py-6 rounded-2xl hover:shadow-2xl transition-all duration-300 border-2 border-green-200 hover:border-green-300 min-w-[200px] transform hover:-translate-y-1"
            onClick={() => navigate("/users")}
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Users className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-lg">User Management</span>
            </div>
          </button>

          <button
            className="group bg-white hover:bg-green-50 text-green-700 hover:text-green-800 px-8 py-6 rounded-2xl hover:shadow-2xl transition-all duration-300 border-2 border-green-200 hover:border-green-300 min-w-[200px] transform hover:-translate-y-1"
            onClick={() => navigate("/marketplace")}
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-lg">Marketspace Management</span>
            </div>
          </button>

          <button
            className="group bg-white hover:bg-green-50 text-green-700 hover:text-green-800 px-8 py-6 rounded-2xl hover:shadow-2xl transition-all duration-300 border-2 border-green-200 hover:border-green-300 min-w-[200px] transform hover:-translate-y-1"
            onClick={() => navigate("/warehouse")}
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-slate-400 to-slate-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Warehouse className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-lg">Warehouse Management</span>
            </div>
          </button>

          <button
            className="group bg-white hover:bg-green-50 text-green-700 hover:text-green-800 px-8 py-6 rounded-2xl hover:shadow-2xl transition-all duration-300 border-2 border-green-200 hover:border-green-300 min-w-[200px] transform hover:-translate-y-1"
            onClick={() => navigate("/finance")}
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-lg">Finance Management</span>
            </div>
          </button>

          <button
            className="group bg-white hover:bg-green-50 text-green-700 hover:text-green-800 px-8 py-6 rounded-2xl hover:shadow-2xl transition-all duration-300 border-2 border-green-200 hover:border-green-300 min-w-[200px] transform hover:-translate-y-1"
            onClick={() => navigate("/driver")}
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-lg">Driver</span>
            </div>
          </button>


          <button
            className="group bg-white hover:bg-green-50 text-green-700 hover:text-green-800 px-8 py-6 rounded-2xl hover:shadow-2xl transition-all duration-300 border-2 border-green-200 hover:border-green-300 min-w-[200px] transform hover:-translate-y-1"
            onClick={() => navigate("/logistics")}
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-lg">Logistics Management</span>
            </div>
          </button>
          <button
            className="group bg-white hover:bg-green-50 text-green-700 hover:text-green-800 px-8 py-6 rounded-2xl hover:shadow-2xl transition-all duration-300 border-2 border-green-200 hover:border-green-300 min-w-[200px] transform hover:-translate-y-1"
            onClick={() => navigate("/login")}
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                {/* Optional icon */}
                <span className="font-bold text-white">🔑</span>
              </div>
              <span className="font-semibold text-lg">Login</span>
            </div>
          </button>


        </div>

        {/* Subtle Footer */}
        <div className={`text-center mt-16 transform transition-all duration-1000 delay-600 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'}`}>
          <p className="text-slate-500 text-sm">
            Select a module to get started
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;