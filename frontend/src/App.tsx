import React from "react";
import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import UserDashboard from "./pages/UserManagement/UserDashboard";
import WarehouseDashboard from "./pages/WarehouseManagement/WarehouseDashboard";
import MarketspaceDashboard from "./pages/MarketspaceManagement/MarketspaceDashboard";
import FinanceDashboard from "./pages/FinanceManagement/FinanceDashboard";
import LogisticsDashboard from "./pages/LogisticsManagement/LogisticsDashboard";
import Login from "./pages/login";
import Register from "./pages/RegisterAndOthers/Register"; //add register user
import ForgotPassword from "./pages/RegisterAndOthers/forgotPassword"; // user forgot password
import VerifyEmail from "./pages/RegisterAndOthers/verifyEmail"; // OTP verify email
import RegisterBuyer from "./pages/RegisterAndOthers/RegisterBuyer";
import ProtectedRoute from "./components/ProtectedRoute"
import EmployeeDashboard from "./pages/AdminManagement/EmployeeDashboard";
//hi nimesh
const App: React.FC = () => {
  return (
    <div>
      <Routes>
        {/* Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register/>}/> 
        <Route path="/forgot-password" element = {<ForgotPassword/>}/>
        <Route path="/verify-email" element = {<VerifyEmail/>}/>
        <Route path="/register-buyer" element={<RegisterBuyer />} />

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
            <ProtectedRoute allowedRoles={["admin","buyer"]}>
              <MarketspaceDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/warehouse"
          element={
            <ProtectedRoute allowedRoles={["InventoryManager", "admin"]}>
              <WarehouseDashboard />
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
        <Route
            path="/admin/employees"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />

      </Routes>
    </div>
  );
};

export default App;