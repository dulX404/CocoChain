// src/App.tsx
import React from "react";
import {Routes, Route} from 'react-router-dom';
import HomePage from "./pages/HomePage";
import UserDashboard from"./pages/UserManagement/UserDashboard"
import WarehouseDashboard from "./pages/WarehouseManagement/WarehouseDashboard";
import MarketspaceDashboard from "./pages/MarketspaceManagement/MarketspaceDashboard";
import FinanceDashboard from "./pages/FinanceManagement/FinanceDashboard";
import LogisticsDashboard from "./pages/LogisticsManagement/LogisticsDashboard";


const App: React.FC = () => {
  return (
 
<div>

    {/* Routes*/}
    <Routes>

      {/* HomePage */}
      <Route path="/" element={<HomePage />} />


      {/* User Management Routes */}
      <Route path="/users" element={<UserDashboard />} />


      {/* Marketspace Management Routes */}
      <Route path="/marketspace" element={<MarketspaceDashboard />} />


      {/* Warehouse Management Routes */}
      <Route path="/warehouse" element={<WarehouseDashboard/>} />


      {/* Finance Management Routes */}
      <Route path="/finance" element={<FinanceDashboard />} />


      {/* Logistics Management Routes */}
      <Route path="/logistics" element={<LogisticsDashboard />} />


    </Routes>
</div>


  );
};

export default App;
