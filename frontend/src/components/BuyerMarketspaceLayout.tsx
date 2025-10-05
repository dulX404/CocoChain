// src/components/MarketplaceLayout.tsx
import React from "react";
import MarketspaceOrderManagementNavbarBuyer from "./BuyerNavbar";

interface MarketplaceLayoutProps {
    children: React.ReactNode;
}

const MarketplaceLayoutBuyer: React.FC<MarketplaceLayoutProps> = ({ children }) => {
    return (
        <div className="flex h-screen">
            {/* Sidebar stays fixed and scrollable independently */}
            <div className="h-screen sticky top-0">
                <MarketspaceOrderManagementNavbarBuyer />
            </div>

            {/* Main content scrolls independently */}
            <main className="flex-1 p-6 overflow-auto h-screen">
                {children}
            </main>
        </div>
    );
};

export default MarketplaceLayoutBuyer;
