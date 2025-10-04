import React from "react";
import { Routes, Route, Navigate } from "react-router-dom"; // ✅ Added Navigate
import HomePage from "./pages/HomePage";
import UserDashboard from "./pages/UserManagement/UserDashboard";
// import WarehouseDashboard from "./pages/WarehouseManagement/WarehouseDashboard"; // ❌ removed (unused)
import MarketspaceDashboard from "./pages/MarketspaceManagement/MarketspaceDashboard";
import FinanceDashboard from "./pages/FinanceManagement/FinanceDashboard";
import LogisticsDashboard from "./pages/LogisticsManagement/LogisticsDashboard";
import Login from "./pages/login";
import Register from "./pages/RegisterAndOthers/Register"; 
import ForgotPassword from "./pages/RegisterAndOthers/forgotPassword";
import VerifyEmail from "./pages/RegisterAndOthers/verifyEmail";
import ProtectedRoute from "./components/ProtectedRoute";

// Dashboard & Sidebar
import Dashboard from "./pages/WarehouseManagement/Dashboard";
import ModuleSidebar from "./pages/WarehouseManagement/ModuleSidebar";
import SummarySidebar from "./pages/WarehouseManagement/SummarySidebar";

// Staff
import AddStaff from "./pages/WarehouseManagement/AddStaff";
import StaffList from "./pages/WarehouseManagement/StaffList";
import EditStaff from "./pages/WarehouseManagement/EditStaff";

// Stock
import AddStockBatch from "./pages/WarehouseManagement/AddStockBatch";
import StockBatchList from "./pages/WarehouseManagement/StockBatchList";
import EditStockBatch from "./pages/WarehouseManagement/EditStockBatch";

// Warehouse
import Warehouse from "./pages/WarehouseManagement/Warehouse";

// Summary
import SummaryPage from "./pages/WarehouseManagement/SummaryPage";

const App: React.FC = () => {
  return (
    <div>
      <Routes>
        {/* Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} /> 
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        {/* Role-protected routes */}
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={["user", "admin"]}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/marketspace"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <MarketspaceDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/warehouse"
          element={
            <ProtectedRoute allowedRoles={["InventoryManager", "admin"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/finance"
          element={
            <ProtectedRoute allowedRoles={["FinanceManager", "admin"]}>
              <FinanceDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/logistics"
          element={
            <ProtectedRoute allowedRoles={["LogisticManager", "admin"]}>
              <LogisticsDashboard />
            </ProtectedRoute>
          }
        />

        {/* Staff Module */}
        <Route
          path="/staff/*"
          element={
            <div style={{ display: "flex", minHeight: "100vh" }}>
              <ModuleSidebar module="staff" />
              <div style={{ flex: 1, padding: 20 }}>
                <Routes>
                  <Route path="list" element={<StaffList />} />
                  <Route path="add" element={<AddStaff />} />
                  <Route path="edit/:id" element={<EditStaff />} />
                  <Route path="*" element={<Navigate to="list" />} /> {/* ✅ Fixed */}
                </Routes>
              </div>
            </div>
          }
        />

        {/* Stock Module */}
        <Route
          path="/stock-batches/*"
          element={
            <div style={{ display: "flex", minHeight: "100vh" }}>
              <ModuleSidebar module="stock" />
              <div style={{ flex: 1, padding: 20 }}>
                <Routes>
                  <Route path="list" element={<StockBatchList />} />
                  <Route path="add" element={<AddStockBatch />} />
                  <Route path="edit/:id" element={<EditStockBatch />} />
                  <Route path="*" element={<Navigate to="list" />} /> {/* ✅ Fixed */}
                </Routes>
              </div>
            </div>
          }
        />

        {/* Warehouse Module */}
        <Route
          path="/storages"
          element={
            <div style={{ display: "flex", minHeight: "100vh" }}>
              <ModuleSidebar module="warehouse" />
              <div style={{ flex: 1, padding: 20 }}>
                <Warehouse />
              </div>
            </div>
          }
        />

        {/* Summary Module */}
        <Route
          path="/summary"
          element={
            <div style={{ display: "flex", minHeight: "100vh" }}>
              <SummarySidebar />
              <div style={{ flex: 1, padding: 20 }}>
                <SummaryPage />
              </div>
            </div>
          }
        />
      </Routes>
    </div>
  );
};

export default App;
