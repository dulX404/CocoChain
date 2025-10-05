import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  ShoppingCart, 
  CreditCard, 
  MapPin, 
  MessageSquare, 
  Truck,
  AlertTriangle,
  BarChart3,
  User,
  Bell,
  Search,
  LogOut,
  Settings,
  Menu,
  X
} from 'lucide-react';

interface NavigationItem {
  name: string;
  icon: React.ComponentType<any>;
  badge?: string | number;
  href: string;
}

interface LayoutProps {
  children: React.ReactNode;
}

const DriverLayout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState(3);

  const navigationItems: NavigationItem[] = [
    // { name: 'Dashboard', icon: Home, badge: 5, href: '/dashboard' }, // Hidden for demo
    { name: 'Orders', icon: ShoppingCart, href: '/orders' },
    { name: 'Expenses', icon: CreditCard, href: '/expenses' },
    
    // { name: 'Messages', icon: MessageSquare, badge: '3', href: '/messages' }, // Hidden for demo
    { name: 'Vehicle', icon: Truck, href: '/vehicles' },
    // { name: 'SOS', icon: AlertTriangle, badge: '!', href: '/sos' }, // Hidden for demo
    { name: 'Reports', icon: BarChart3, href: '/reports' },
    { name: 'Locations', icon: MapPin, href: '/locations' },
    { name: 'Profile', icon: User, href: '/profile' },
  ];

  const handleLogout = () => {
    // Logout logic here
    console.log('Logging out...');
  };

  // Get current active item based on current route
  const getCurrentActiveItem = () => {
    const currentPath = location.pathname;
    const activeItem = navigationItems.find(item => item.href === currentPath);
    return activeItem?.name || 'Dashboard';
  };

  const activeItem = getCurrentActiveItem();

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'w-80' : 'w-20'} transition-all duration-300 flex flex-col bg-gradient-to-b from-green-600 to-green-800 text-white shadow-2xl relative`}>
        
        {/* Logo Section */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-green-500/30">
          <div className="flex items-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <div className="text-2xl font-bold text-white">C</div>
            </div>
            {isSidebarOpen && (
              <div className="ml-3">
                <h1 className="text-xl font-bold text-white">CoCoChain</h1>
                <p className="text-xs text-green-200">Supply Chain Management</p>
              </div>
            )}
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 px-4 py-6">
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem === item.name;
              const isSOS = item.name === 'SOS';

              return (
                <li key={item.name}>
                  <Link to={item.href || '#'}>
                    <div
                      className={`
                        group flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 relative overflow-hidden
                        ${isActive
                          ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm transform scale-105'
                          : 'text-green-100 hover:bg-white/10 hover:text-white hover:scale-105'}
                        ${isSOS ? 'hover:bg-red-500/20' : ''}
                      `}
                    >
                      <div className="flex items-center">
                        <Icon
                          className={`
                            ${isSidebarOpen ? 'mr-3' : 'mx-auto'} h-5 w-5 transition-colors duration-200
                            ${isActive ? 'text-white' : 'text-green-200'}
                            ${isSOS ? 'text-red-300' : ''}
                          `}
                        />
                        {isSidebarOpen && <span>{item.name}</span>}
                      </div>

                      {item.badge && isSidebarOpen && (
                        <span
                          className={`
                            ml-auto inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-bold text-white min-w-[20px] h-5
                            ${isSOS ? 'bg-red-500 animate-pulse' : 'bg-green-500'}
                          `}
                        >
                          {item.badge}
                        </span>
                      )}

                      {isActive && (
                        <div className="absolute left-0 top-0 h-full w-1 bg-white rounded-r-full" />
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Settings & Logout Section */}
        <div className="border-t border-green-500/30 p-4 space-y-2">
          {/* Settings button hidden for demo */}
          {/* <button className="group flex w-full items-center rounded-xl px-4 py-3 text-sm font-medium text-green-100 transition-all duration-200 hover:bg-white/10 hover:text-white">
            <Settings className={`${isSidebarOpen ? 'mr-3' : 'mx-auto'} h-5 w-5 text-green-200`} />
            {isSidebarOpen && <span>Settings</span>}
          </button> */}
          
          <button 
            onClick={handleLogout}
            className="group flex w-full items-center rounded-xl px-4 py-3 text-sm font-medium text-red-200 transition-all duration-200 hover:bg-red-500/20 hover:text-red-100"
          >
            <LogOut className={`${isSidebarOpen ? 'mr-3' : 'mx-auto'} h-5 w-5`} />
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </div>

      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 h-16">
          <div className="flex items-center justify-between h-full px-6">
            {/* Left side */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors duration-200"
              >
                {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              
              {/* Search bar removed */}
              {/* <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search anything..."
                  className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all duration-200"
                />
              </div> */}
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-4">
              {/* Notifications removed */}
              {/* <button className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors duration-200">
                <Bell className="h-5 w-5" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {notifications}
                  </span>
                )}
              </button> */}

              {/* Profile Dropdown - now links to /profile */}
              <Link to="/profile" className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors duration-200">
                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center text-white font-semibold text-sm">
                  J
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-700">Janaka</p>
                  <p className="text-xs text-gray-500">Driver</p>
                </div>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-gray-50 p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DriverLayout;