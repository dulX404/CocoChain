import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    MdDashboard,
    MdListAlt,
    MdShoppingCart,
    MdMessage,
    MdSettings,
    MdLogout,
    MdAttachMoney,
} from "react-icons/md";

interface NavItem {
    name: string;
    path: string;
    icon: React.ReactNode;
    badge?: string | number;
    description?: string;
}

const navItems: NavItem[] = [
    {
        name: "Dashboard",
        path: "/users/dashboard",
        icon: <MdDashboard size={20} />,
        description: "Overview & Analytics"
    },
     {
        name: "Finance Tracker",
        path: "/users/finance",
        icon: <MdAttachMoney size={20} />,
        description: "Track Income & Expenses"
    },
    {
        name: "My Listings",
        path: "/users/my-listings",
        icon: <MdListAlt size={20} />,
        description: "Manage Products"
    },
    {
        name: "Orders",
        path: "/users/orders",
        icon: <MdShoppingCart size={20} />,
        badge: 3,
        description: "Active Orders"
    },
    {
        name: "Messages",
        path: "/users/messages",
        icon: <MdMessage size={20} />,
        badge: 5,
        description: "Customer Chat"
    },
    {
        name: "Settings",
        path: "/users/settings",
        icon: <MdSettings size={20} />,
        description: "Preferences"
    },
];

const FarmerNavbar: React.FC = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        // Clear all authentication data from localStorage
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        
        // Optional: Clear any other stored data
        // localStorage.clear(); // Use this if you want to clear everything
        
        // Redirect to login page
        navigate('/login');
        
        // Optional: Show a success message (if you have a toast/notification system)
        console.log('Logged out successfully');
    };

    return (
        <div className="w-80 h-screen bg-gradient-to-b from-green-600 to-green-800 text-white shadow-2xl flex flex-col relative">

            {/* Logo Section */}
            <div className="flex h-16 items-center justify-between px-6 border-b border-green-500/30">
                <div className="flex items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm shadow-lg flex-shrink-0">
                        <div className="text-2xl font-bold text-white">C</div>
                    </div>
                    <div className="ml-3">
                        <h1 className="text-xl font-bold text-white">CocoChain</h1>
                        <p className="text-xs text-green-200">Marketplace Hub</p>
                    </div>
                </div>
            </div>

            {/* Main Navigation */}
            <nav className="flex-1 px-4 py-6">
                <ul className="space-y-2">
                    {navItems.map((item) => (
                        <li key={item.name}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) =>
                                    `group flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 relative overflow-hidden ${isActive
                                        ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm transform scale-105'
                                        : 'text-green-100 hover:bg-white/10 hover:text-white hover:scale-105'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <div className="flex items-center min-w-0 flex-1">
                                            <span className={`mr-3 flex-shrink-0 h-5 w-5 transition-all duration-200 ${isActive ? 'text-white scale-110' : 'text-green-200'}`}>
                                                {item.icon}
                                            </span>
                                            <div className="flex flex-col min-w-0">
                                                <span className="truncate">{item.name}</span>
                                                <span className="text-xs text-green-300 opacity-75 truncate">{item.description}</span>
                                            </div>
                                        </div>

                                        {item.badge && (
                                            <span className="ml-2 inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-bold text-white min-w-[20px] h-5 bg-green-500 shadow-lg animate-pulse">
                                                {item.badge}
                                            </span>
                                        )}

                                        {isActive && (
                                            <div className="absolute left-0 top-0 h-full w-1 bg-white rounded-r-full shadow-lg" />
                                        )}
                                    </>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Bottom Section */}
            <div className="border-t border-green-500/30 p-4">
                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="group flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-medium text-red-200 transition-all duration-200 hover:bg-red-500/20 hover:text-red-100 hover:scale-105"
                >
                    <MdLogout className="mr-3 h-5 w-5" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default FarmerNavbar;