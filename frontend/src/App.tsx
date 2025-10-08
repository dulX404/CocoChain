import React from "react";
import { Routes, Route, Outlet, Navigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";

// Public Pages
import HomePage from "./pages/HomePage";
import Login from "./pages/login";
import Register from "./pages/RegisterAndOthers/Register";
import ForgotPassword from "./pages/RegisterAndOthers/forgotPassword";
import VerifyEmail from "./pages/RegisterAndOthers/verifyEmail";
import RegisterBuyer from "./pages/RegisterAndOthers/RegisterBuyer";

// Components
import ProtectedRoute from "./components/ProtectedRoute";
import MarketspaceLayout from "./components/FarmerMarketspaceLayout";

// Dashboards
import UserDashboard from "./pages/UserManagement/UserDashboard";
import WarehouseDashboard from "./pages/WarehouseManagement/WarehouseDashboard";
import MarketspaceDashboard from "./pages/MarketspaceManagement/MarketspaceDashboard";
import FinanceDashboard from "./pages/FinanceManagement/FinanceDashboard";
import LogisticsDashboard from "./pages/LogisticsManagement/LogisticsDashboard";
import EmployeeDashboard from "./pages/AdminManagement/EmployeeDashboard";
import DriverDashboard from "./pages/LogisticsManagement/DriverDashboard";

// Warehouse Management
import Dashboard from "./pages/WarehouseManagement/Dashboard";
import ModuleSidebar from "./pages/WarehouseManagement/ModuleSidebar";
import SummarySidebar from "./pages/WarehouseManagement/SummarySidebar";
import AddStaff from "./pages/WarehouseManagement/AddStaff";
import StaffList from "./pages/WarehouseManagement/StaffList";
import EditStaff from "./pages/WarehouseManagement/EditStaff";
import AddStockBatch from "./pages/WarehouseManagement/AddStockBatch";
import StockBatchList from "./pages/WarehouseManagement/StockBatchList";
import EditStockBatch from "./pages/WarehouseManagement/EditStockBatch";
import Warehouse from "./pages/WarehouseManagement/Warehouse";
import SummaryPage from "./pages/WarehouseManagement/SummaryPage";

// Marketspace Management
import MyListings from "./pages/MarketspaceManagement/Farmer/MyListings";
import AddListing from "./pages/MarketspaceManagement/Farmer/AddListing";
import FarmerDashboard from "./pages/MarketspaceManagement/Farmer/FarmerDashboard";
import FarmerFinanceTracker from "./pages/MarketspaceManagement/Farmer/FarmerFinanceTracker";
import FarmerAnalytics from "./pages/MarketspaceManagement/Farmer/FarmerAnalytics";
import MarketplaceLayoutBuyer from "./components/BuyerMarketspaceLayout";
import AllListings from "./pages/MarketspaceManagement/Buyer/AllListings";
import BuyerOrdersPage from "./pages/MarketspaceManagement/Buyer/BuyerOrdersPage";
import ListingDetail from "./components/ListingDetail";
import AboutUs from "./pages/MarketspaceManagement/Buyer/AboutUs";
import ContactUs from "./pages/MarketspaceManagement/Buyer/ContactUs";
import FarmerOrdersPage from "./pages/MarketspaceManagement/Farmer/FarmerOrdersPage";


// Finance Management
import PayrollList from "./pages/FinanceManagement/payrollList";
import PayrollForm from "./pages/FinanceManagement/payrollForm";
import UserRefund from "./pages/FinanceManagement/refundForm";
import AdminRefund from "./pages/FinanceManagement/refundHandle";
import CheckoutForm from "./pages/FinanceManagement/checkoutForm";
import PaymentsList from "./pages/FinanceManagement/paymentList";
import EmployeeLatestPayroll from "./pages/FinanceManagement/employee";

// Logistics Management
import Vehicles from "./pages/LogisticsManagement/Vehicle";
import VehicleCreate from "./pages/LogisticsManagement/VehicleCreate";
import VehicleDetails from "./pages/LogisticsManagement/VechileDetails";
import DriverManagement from "./pages/LogisticsManagement/DriverManagement";
import DriverCreate from "./pages/LogisticsManagement/DriverCreate";
import DriverDetails from "./pages/LogisticsManagement/DriverDetails";
import OrderAssignment from "./pages/LogisticsManagement/OrderAssignment";
import DriverDeliveries from "./pages/LogisticsManagement/DriverDeliveries";
import DriverExpenses from "./pages/LogisticsManagement/DriverExpenses";
import DriverVehicle from "./pages/LogisticsManagement/DriverVehicle";
import LiveTracking from "./pages/LogisticsManagement/LiveTracking";
import ManagerUserProfile from "./pages/LogisticsManagement/ManagerUserProfile";
import DriverUserProfile from "./pages/LogisticsManagement/DriverUserProfile";
import DriverLocation from "./pages/LogisticsManagement/DriverLocation";
import CompletedDeliveries from "./pages/LogisticsManagement/Analytics";

import FarmerSettings from "./pages/MarketspaceManagement/Farmer/FarmerSettings";

// Stripe Configuration
const stripePromise = loadStripe(
  "pk_test_51S2T3hABS5ohUB436XBTU0qqaKLIBZwg0FXU7cslaMFnRI0XznqUs72XfTAM3oVBV0mq7ty17RZbDNJiDHLZRZov00v27xqMuy"
);

const App: React.FC = () => {
  return (
    <Routes>
      {/* ==================== PUBLIC ROUTES ==================== */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/register-buyer" element={<RegisterBuyer />} />

      {/* ==================== ADMIN ROUTES ==================== */}
      <Route
        path="/admin/employees"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />

      {/* ==================== USER MANAGEMENT ==================== */}
      <Route
        path="/users"
        element={
          <ProtectedRoute allowedRoles={["user", "admin"]}>
            <UserDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/dashboard"
        element={
          <ProtectedRoute allowedRoles={["user", "admin"]}>
            <FarmerDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/users/finance"
        element={
          <ProtectedRoute allowedRoles={["user", "admin"]}>
            <FarmerFinanceTracker />
          </ProtectedRoute>
        }
      /><Route
        path="/users/analytics"
        element={
          <ProtectedRoute allowedRoles={["user", "admin"]}>
            <FarmerAnalytics />
          </ProtectedRoute>
        }
      /><Route
        path="/users/settings"
        element={
          <ProtectedRoute allowedRoles={["user"]}>
            <FarmerSettings />
          </ProtectedRoute>
        }
      />

      {/* ==================== MARKETSPACE ROUTES ==================== */}
      <Route
        path="/marketspace"
        element={
          <ProtectedRoute allowedRoles={["admin", "buyer"]}>
            <MarketspaceDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="/listings" element={<MyListings />} />

      <Route
        path="/marketplace"
        element={
          <MarketplaceLayoutBuyer>
            <AllListings />
          </MarketplaceLayoutBuyer>
        }
      />

      <Route
        path="/listing/:id"
        element={
          <MarketplaceLayoutBuyer>
            <ListingDetail />
          </MarketplaceLayoutBuyer>
        }
      />

      <Route
        path="/about"
        element={
          <MarketplaceLayoutBuyer>
            <AboutUs />
          </MarketplaceLayoutBuyer>
        }
      />

      <Route
        path="/contact"
        element={
          <MarketplaceLayoutBuyer>
            <ContactUs />
          </MarketplaceLayoutBuyer>
        }
      />

      <Route
        path="/users/about"
        element={
          <MarketspaceLayout>
            <AboutUs />
          </MarketspaceLayout>
        }
      />

      <Route
        path="/users/contact"
        element={
          <MarketspaceLayout>
            <ContactUs />
          </MarketspaceLayout>
        }
      />

      <Route
        path="/users/my-listings"
        element={
          <ProtectedRoute allowedRoles={["farmOwner", "admin", "user"]}>
            <MarketspaceLayout>
              <MyListings />
            </MarketspaceLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/create-listing"
        element={
          <ProtectedRoute allowedRoles={["farmOwner", "user"]}>
            <MarketspaceLayout>
              <AddListing onSuccess={() => { }} onClose={() => { }} />
            </MarketspaceLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/users/farmer-orders"
        element={
          <ProtectedRoute allowedRoles={["user", "farmOwner", "admin"]}>
            <MarketspaceLayout>
              <FarmerOrdersPage />
            </MarketspaceLayout>
          </ProtectedRoute>
        }
      />


      <Route
        path="/myorders"
        element={
          <ProtectedRoute allowedRoles={["user", "buyer", "admin"]}>
            <MarketplaceLayoutBuyer>
              <BuyerOrdersPage />
            </MarketplaceLayoutBuyer>
          </ProtectedRoute>
        }
      />



      {/* ==================== WAREHOUSE MANAGEMENT ==================== */}
      <Route
        path="/warehouse"
        element={
          <ProtectedRoute allowedRoles={["InventoryManager", "admin"]}>
            <WarehouseDashboard />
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
                <Route path="*" element={<Navigate to="list" />} />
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
                <Route path="*" element={<Navigate to="list" />} />
              </Routes>
            </div>
          </div>
        }
      />

      {/* Warehouse Storage Module */}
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

      {/* ==================== FINANCE MANAGEMENT ==================== */}
      <Route
        path="/finance"
        element={
          <ProtectedRoute allowedRoles={["FinanceManager", "admin"]}>
            <Outlet />
          </ProtectedRoute>
        }
      >
        <Route index element={<FinanceDashboard />} />
        <Route path="payrolls" element={<PayrollList />} />
        <Route path="payrolls/add" element={<PayrollForm />} />
        <Route path="payrolls/employee" element={<EmployeeLatestPayroll />} />
        <Route path="refunds" element={<UserRefund />} />
        <Route path="refunds/manage" element={<AdminRefund />} />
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

      {/* ==================== LOGISTICS MANAGEMENT ==================== */}
      <Route
        path="/logistics"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <LogisticsDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/logistics/vehicle"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <Vehicles />
          </ProtectedRoute>
        }
      />
      <Route
        path="/logistics/vehicle/create"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <VehicleCreate />
          </ProtectedRoute>
        }
      />
      <Route
        path="/logistics/vehicle/:id"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <VehicleDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/logistics/assignOrders"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <OrderAssignment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/logistics/driverManagement"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <DriverManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/logistics/driverManagement/create"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <DriverCreate />
          </ProtectedRoute>
        }
      />
      <Route
        path="/logistics/driverManagement/:id"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <DriverDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/logistics/monitor"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <LiveTracking />
          </ProtectedRoute>
        }
      />

      <Route
        path="/logistics/profile"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <ManagerUserProfile  />
          </ProtectedRoute>
        }
      />
      <Route
        path="/logistics/reports"
        element={
          <ProtectedRoute allowedRoles={["OperationsManager", "admin"]}>
            <CompletedDeliveries  />
          </ProtectedRoute>
        }
      />


      {/* ==================== DRIVER ROUTES ==================== */}
      <Route
        path="/driver"
        element={
          <ProtectedRoute allowedRoles={["Driver", "admin"]}>
            <DriverDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/driver/deliveries"
        element={
          <ProtectedRoute allowedRoles={["Driver", "admin"]}>
            <DriverDeliveries />
          </ProtectedRoute>
        }
      />
      <Route
        path="/driver/expenses"
        element={
          <ProtectedRoute allowedRoles={["Driver", "admin"]}>
            <DriverExpenses />
          </ProtectedRoute>
        }
      />

      <Route
        path="/driver/vehicle"
        element={
          <ProtectedRoute allowedRoles={["Driver", "admin"]}>
            <DriverVehicle />
          </ProtectedRoute>
        }
      />
      <Route
        path="/driver/profile"
        element={
          <ProtectedRoute allowedRoles={["Driver", "admin"]}>
            <DriverUserProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/driver/location"
        element={
          <ProtectedRoute allowedRoles={["Driver", "admin"]}>
            <DriverLocation />
          </ProtectedRoute>
        }
      />

      {/* ==================== 404 FALLBACK ==================== */}
      <Route
        path="*"
        element={<div className="text-center p-20">Page Not Found</div>}
      />
    </Routes>
  );
};

export default App
