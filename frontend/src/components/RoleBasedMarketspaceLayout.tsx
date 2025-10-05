// src/components/RoleBasedMarketspaceLayout.tsx
import React from "react";
import MarketspaceLayout from "./FarmerMarketspaceLayout"; // Farmer layout
import MarketplaceLayoutBuyer from "./BuyerMarketspaceLayout"; // Buyer layout

interface RoleBasedMarketspaceLayoutProps {
    children: React.ReactNode;
}

const RoleBasedMarketspaceLayout: React.FC<RoleBasedMarketspaceLayoutProps> = ({ children }) => {
    // Get the user from localStorage (frontend only)
    const user = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")!)
        : null;

    if (!user) {
        return <div className="text-center p-20">Please login to access this page</div>;
    }

    switch (user.role) {
        case "user":
            return <MarketspaceLayout>{children}</MarketspaceLayout>;

        case "buyer":
            return <MarketplaceLayoutBuyer>{children}</MarketplaceLayoutBuyer>;

        default:
            return <div className="text-center p-20">Access denied for your role</div>;
    }
};

export default RoleBasedMarketspaceLayout;
