// src/components/MarketspaceLayout.tsx
import React from "react";
import MarketspaceOrderManagementNavbar from "./FarmerNavbar";

interface MarketspaceLayoutProps {
    children: React.ReactNode;
}

const MarketspaceLayout: React.FC<MarketspaceLayoutProps> = ({ children }) => {
    return (
        <div className="flex h-screen">
            {/* Sidebar stays fixed and scrollable independently */}
            <div className="h-screen sticky top-0">
                <MarketspaceOrderManagementNavbar />
            </div>

            {/* Main content scrolls independently */}
            <main className="flex-1 p-6 overflow-auto h-screen">
                {children}
            </main>
        </div>
    );
};

export default MarketspaceLayout;
