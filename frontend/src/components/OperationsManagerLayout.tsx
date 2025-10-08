import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home,
  ClipboardList,
  Truck,
  Users,
  Radio,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';

interface NavigationItem {
  name: string;
  icon: React.ComponentType<any>;
  href: string;
  description: string;
}

interface LayoutProps {
  children: React.ReactNode;
}

interface UserProfile {
  name: string;
  role: string;
}

const OperationsManagerLayout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>({ name: 'Operations Manager', role: 'Operations Manager' });

  const navigationItems: NavigationItem[] = [
    { 
      name: 'Dashboard', 
      icon: Home, 
      href: '/logistics',
      description: 'Overview & quick actions'
    },
    { 
      name: 'Order Assignment', 
      icon: ClipboardList, 
      href: '/logistics/assignOrders',
      description: 'Assign & manage driver orders'
    },
    { 
      name: 'Fleet Management', 
      icon: Truck, 
      href: '/logistics/vehicle',
      description: 'Manage vehicles & maintenance'
    },
    { 
      name: 'Driver Management', 
      icon: Users, 
      href: '/logistics/driverManagement',
      description: 'Manage driver profiles'
    },
    { 
      name: 'Live Tracking', 
      icon: Radio, 
      href: '/logistics/monitor',
      description: 'Monitor deliveries in real-time'
    },
    { 
      name: 'Analytics', 
      icon: BarChart3, 
      href: '/logistics/reports',
      description: 'View reports & insights'
    },
    { 
      name: 'Profile', 
      icon: User, 
      href: '/logistics/profile',
      description: 'Manage your account'
    },
  ];

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const user = localStorage.getItem("user");
      if (!user) return;
      
      const token = JSON.parse(user).token;
      const response = await fetch('http://localhost:5001/api/user/my-profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUserProfile({
            name: data.data.name || 'Operations Manager',
            role: 'Operations Manager'
          });
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const getCurrentActiveItem = () => {
    const currentPath = location.pathname;
    const activeItem = navigationItems.find(item => item.href === currentPath);
    return activeItem?.name || 'Dashboard';
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const activeItem = getCurrentActiveItem();

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'w-80' : 'w-20'} transition-all duration-300 flex flex-col bg-gradient-to-b from-green-600 to-green-800 text-white shadow-2xl relative`}>
        
        {/* Logo Section */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-green-500/30">
          <div className="flex items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/90 backdrop-blur-sm p-1.5 shadow-lg">
              <img 
                src="/logo.png" 
                alt="CoCoChain Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            {isSidebarOpen && (
              <div className="ml-3">
                <h1 className="text-xl font-bold text-white">CoCoChain</h1>
                <p className="text-xs text-green-200">Operations Manager</p>
              </div>
            )}
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto">
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem === item.name;
              const isHovered = hoveredItem === item.name;

              return (
                <li key={item.name}>
                  <Link to={item.href || '#'}>
                    <div
                      onMouseEnter={() => setHoveredItem(item.name)}
                      onMouseLeave={() => setHoveredItem(null)}
                      className={`
                        group flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-base font-medium transition-all duration-200 relative overflow-hidden
                        ${isActive
                          ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm transform scale-105'
                          : 'text-green-100 hover:bg-white/10 hover:text-white hover:scale-110 hover:shadow-md'}
                      `}
                    >
                      <div className="flex items-center flex-1 min-w-0">
                        <Icon
                          className={`
                            ${isSidebarOpen ? 'mr-3' : 'mx-auto'} h-6 w-6 transition-all duration-200 flex-shrink-0
                            ${isActive ? 'text-white' : 'text-green-200'}
                            ${isHovered ? 'scale-110' : ''}
                          `}
                        />
                        {isSidebarOpen && (
                          <div className="flex-1 min-w-0">
                            <span className="block truncate">{item.name}</span>
                            {isHovered && (
                              <span className="block text-xs text-green-200 mt-0.5 truncate">
                                {item.description}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {isSidebarOpen && isHovered && (
                        <ChevronRight className="h-4 w-4 text-white ml-2 flex-shrink-0" />
                      )}

                      {isActive && (
                        <div className="absolute left-0 top-0 h-full w-1 bg-white rounded-r-full shadow-lg" />
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Section */}
        <div className="border-t border-green-500/30 p-4">
          <button 
            onClick={handleLogout}
            className="group flex w-full items-center justify-center rounded-xl px-4 py-4 text-base font-semibold bg-red-500 hover:bg-red-600 text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
          >
            <LogOut className={`${isSidebarOpen ? 'mr-3' : ''} h-5 w-5`} />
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
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors duration-200 hover:scale-110"
                title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              >
                {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              
              <div className="hidden md:block">
                <h2 className="text-lg font-semibold text-gray-800">{activeItem}</h2>
                <p className="text-xs text-gray-500">
                  {navigationItems.find(item => item.name === activeItem)?.description || 'Active'}
                </p>
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-4">
              <Link to="/logistics/profile" className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer transition-all duration-200 hover:scale-105">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center text-white font-semibold text-sm shadow-md">
                  {getInitials(userProfile.name)}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-700">{userProfile.name}</p>
                  <p className="text-xs text-gray-500">{userProfile.role}</p>
                </div>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default OperationsManagerLayout;