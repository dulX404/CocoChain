import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;

  const [redirect, setRedirect] = useState(false);

  useEffect(() => {
    if (user && !allowedRoles.includes(user.role)) {
      const timer = setTimeout(() => setRedirect(true), 2000); // 2s delay
      return () => clearTimeout(timer);
    }
  }, [user, allowedRoles]);

  if (!user) {
    // Not logged in → show message before redirect
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="bg-white shadow-lg rounded-xl p-8 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p className="text-gray-700">Please login first to access this page.</p>
          
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    // Wrong role → show message before redirect
    if (redirect) {
      switch (user.role) {
        case "admin":
          return <Navigate to="/marketspace" replace />;
        case "InventoryManager":
          return <Navigate to="/warehouse" replace />;
        case "FinanceManager":
          return <Navigate to="/finance" replace />;
        case "OperationsManager":
          return <Navigate to="/logistics" replace />;
        case "Driver":
          return <Navigate to="/driver" replace />
        case "user":
          return <Navigate to="/users" replace />;
        default:
          return <Navigate to="/" replace />;
      }
    }

    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="bg-white shadow-lg rounded-xl p-8 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p className="text-gray-700">
            You have no access to this page with your role:{" "}
            <span className="font-semibold">{user.role}</span>
          </p>
          <p className="text-gray-500 mt-2">Redirecting...</p>
        </div>
      </div>
    );
  }

  // Authorized → render component
  return <>{children}</>;
};

export default ProtectedRoute;