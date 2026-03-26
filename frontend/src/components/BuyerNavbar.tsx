import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    MdListAlt,
    MdShoppingCart,
    MdInfo,
    MdContactMail,
    MdLogout,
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
        name: "Listings",
        path: "/marketplace",
        icon: <MdListAlt size={22} />,
        description: "Browse Products"
    },
    {
        name: "Orders",
        path: "/myorders",
        icon: <MdShoppingCart size={22} />,
        description: "Your Orders"
    },
    {
        name: "About Us",
        path: "/about",
        icon: <MdInfo size={22} />,
        description: "Learn About CocoChain"
    },
    {
        name: "Contact Us",
        path: "/contact",
        icon: <MdContactMail size={22} />,
        description: "Get In Touch"
    },
];

const MarketspaceOrderManagementNavbarBuyer: React.FC = () => {
    const navigate = useNavigate();
    const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null;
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
            <style>{`
                .nav-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .nav-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .nav-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.3);
                    border-radius: 10px;
                }
                .nav-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.5);
                }
                .nav-scrollbar {
                    scrollbar-width: thin;
                    scrollbar-color: rgba(255, 255, 255, 0.3) transparent;
                }
            `}</style>

            {/* Logo Section - Fixed at top */}
            <div className="flex-shrink-0 h-20 px-6 border-b border-white/10 bg-black/10 backdrop-blur-sm">
                <div className="flex h-full items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-lg flex-shrink-0 transform hover:scale-105 transition-transform">
                            <div className="text-2xl font-bold bg-gradient-to-br from-green-600 to-green-800 bg-clip-text text-transparent">C</div>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white tracking-tight">CocoChain</h1>
                            <p className="text-xs text-green-100/80 font-medium">Marketplace</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* User Profile Section */}
            <div className="flex-shrink-0 px-6 py-4 border-b border-white/10 bg-black/5">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/15 transition-all cursor-pointer">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold shadow-lg flex-shrink-0">
                        {user ? user.name[0].toUpperCase() : "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{user ? user.name : "User"}</p>
                        <p className="text-xs text-white/60 truncate">{user ? user.email : "user@example.com"}</p>
                    </div>
                    <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </div>
            </div>

            {/* Main Navigation - Scrollable */}
            <nav className="flex-1 px-4 py-6 overflow-y-auto nav-scrollbar">
                <div className="space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) =>
                                `group flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-300 relative overflow-hidden ${isActive
                                    ? 'bg-white text-green-700 shadow-lg transform scale-[1.02]'
                                    : 'text-white/90 hover:bg-white/15 hover:text-white hover:scale-[1.02] hover:shadow-md'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    {/* Gradient background effect for active state */}
                                    {isActive && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-white to-green-50 opacity-100" />
                                    )}

                                    <div className="flex items-center min-w-0 flex-1 relative z-10">
                                        <span className={`mr-3 flex-shrink-0 transition-all duration-300 ${isActive ? 'text-green-600 scale-110' : 'text-white/90 group-hover:scale-110'
                                            }`}>
                                            {item.icon}
                                        </span>
                                        <div className="flex flex-col min-w-0">
                                            <span className={`truncate font-semibold ${isActive ? 'text-green-800' : 'text-white'
                                                }`}>
                                                {item.name}
                                            </span>
                                            <span className={`text-xs truncate ${isActive ? 'text-green-600/80' : 'text-white/60 group-hover:text-white/80'
                                                }`}>
                                                {item.description}
                                            </span>
                                        </div>
                                    </div>

                                    {item.badge && (
                                        <span className={`ml-2 inline-flex items-center justify-center rounded-full px-2.5 py-1 text-xs font-bold min-w-[24px] h-6 shadow-lg relative z-10 ${isActive
                                            ? 'bg-green-600 text-white'
                                            : 'bg-red-500 text-white animate-pulse'
                                            }`}>
                                            {item.badge}
                                        </span>
                                    )}

                                    {/* Active indicator bar */}
                                    {isActive && (
                                        <div className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-green-500 to-green-700 rounded-r-full shadow-lg" />
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>
            </nav>

            {/* Bottom Section - Fixed at bottom */}
            <div className="flex-shrink-0 border-t border-white/10 bg-black/10 backdrop-blur-sm p-4">
                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="group flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-300 bg-red-500/20 text-red-100 hover:bg-red-500 hover:text-white hover:shadow-lg hover:scale-[1.02] border border-red-400/30 hover:border-red-400"
                >
                    <MdLogout className="mr-2 h-5 w-5" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default MarketspaceOrderManagementNavbarBuyer;