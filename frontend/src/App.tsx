import React from "react";
import { Routes, Route, Outlet, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import UserDashboard from "./pages/UserManagement/UserDashboard";
import WarehouseDashboard from "./pages/WarehouseManagement/WarehouseDashboard";
import MarketspaceDashboard from "./pages/MarketspaceManagement/MarketspaceDashboard";
import FinanceDashboard from "./pages/FinanceManagement/FinanceDashboard";
import LogisticsDashboard from "./pages/LogisticsManagement/LogisticsDashboard";
import Login from "./pages/login";
import Register from "./pages/RegisterAndOthers/Register";
import ForgotPassword from "./pages/RegisterAndOthers/forgotPassword";
import VerifyEmail from "./pages/RegisterAndOthers/verifyEmail";
import RegisterBuyer from "./pages/RegisterAndOthers/RegisterBuyer";
import ProtectedRoute from "./components/ProtectedRoute";
import EmployeeDashboard from "./pages/AdminManagement/EmployeeDashboard";


import MyListings from "./pages/MarketspaceManagement/Farmer/MyListings";
import AddListing from "./pages/MarketspaceManagement/Farmer/AddListing";
import PayrollList from "./pages/FinanceManagement/payrollList";
import PayrollForm from "./pages/FinanceManagement/payrollForm";
import UserRefund from "./pages/FinanceManagement/refundForm";
import AdminRefund from "./pages/FinanceManagement/refundHandle";
import CheckoutForm from "./pages/FinanceManagement/checkoutForm";
import PaymentsList from "./pages/FinanceManagement/paymentList";
import EmployeeLatestPayroll from "./pages/FinanceManagement/employee";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import RoleBasedMarketspaceLayout from "./components/RoleBasedMarketspaceLayout";

import DriverDashboard from "./pages/LogisticsManagement/DriverDashboard";
import Vehicles from "./pages/LogisticsManagement/Vehicle";
import VehicleCreate from "./pages/LogisticsManagement/VehicleCreate";
import VehicleDetails from "./pages/LogisticsManagement/VechileDetails";
import DriverManagement from "./pages/LogisticsManagement/DriverManagement";
import DriverCreate from "./pages/LogisticsManagement/DriverCreate";
import DriverDetails from "./pages/LogisticsManagement/DriverDetails";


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

const stripePromise = loadStripe(
  "pk_test_51S2T3hABS5ohUB436XBTU0qqaKLIBZwg0FXU7cslaMFnRI0XznqUs72XfTAM3oVBV0mq7ty17RZbDNJiDHLZRZov00v27xqMuy"
);

const App: React.FC = () => {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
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
          <ProtectedRoute allowedRoles={["admin", "buyer"]}>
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
        path="/logistics"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <LogisticsDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/driver"
        element={
          <ProtectedRoute allowedRoles={["Driver", "admin"]}>
            <DriverDashboard />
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
      <Route
        path="/finance"
        element={
          <ProtectedRoute allowedRoles={["FinanceManager", "admin"]}>
            <Outlet />
          </ProtectedRoute>
        }
      >

        {/* Finance Routes */}

        <Route index element={<FinanceDashboard />} />
        <Route path="payrolls" element={<PayrollList />} />
        <Route path="payrolls/add" element={<PayrollForm />} />
        <Route path="refunds" element={<UserRefund />} />
        <Route path="refunds/manage" element={<AdminRefund />} />
        <Route path="payrolls/employee" element={<EmployeeLatestPayroll />} />

        {/* Stripe-wrapped CheckoutForm */}
        <Route
          path="payment"
          element={
            <Elements stripe={stripePromise}>
              <CheckoutForm />
            </Elements>
          }
        />
        <Route path="payment/list" element={<PaymentsList />} />
      </Route>

      {/* Logistics Routes */}

      <Route
        path="/logistics/vehicle"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <Vehicles />
          </ProtectedRoute>
        }
      ></Route>

      <Route
        path="/logistics/vehicle/create"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <VehicleCreate />
          </ProtectedRoute>
        }
      ></Route>

      <Route
        path="/logistics/vehicle/:id"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <VehicleDetails />
          </ProtectedRoute>
        }
      ></Route>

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

      <Route path="/listings" element={<MyListings />} />

      <Route
        path="/my-listings"
        element={
          <ProtectedRoute allowedRoles={["farmOwner", "admin", "user"]}>
            <RoleBasedMarketspaceLayout>
              <MyListings />
            </RoleBasedMarketspaceLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/create-listing"
        element={
          <ProtectedRoute allowedRoles={["farmOwner", "user"]}>
            <RoleBasedMarketspaceLayout>
              <AddListing onSuccess={() => { }} onClose={() => { }} />
            </RoleBasedMarketspaceLayout>
          </ProtectedRoute>
        }
      />

      {/* Fallback 404 */}
      <Route
        path="*"
        element={<div className="text-center p-20">Page Not Found</div>}
      />

    </Routes>
  );
};

export default App;