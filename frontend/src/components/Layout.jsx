import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Box, LayoutDashboard, Clock, User, LogOut, Settings } from 'lucide-react';

export default function Layout({ currentPage, onNavigate, children }) {
  const { user, logout } = useAuth();

  if (!user) return <>{children}</>;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'history', label: 'Histori', icon: Clock },
    { id: 'account', label: 'Akun', icon: User }
  ];

  const getNavClass = (page) =>
    currentPage === page
      ? 'bg-gray-100 font-semibold text-gray-900'
      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900';

  const getMobileNavClass = (page) =>
    currentPage === page ? 'text-gray-900' : 'text-gray-400';

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
  };

  const userInitial = user.name ? user.name.charAt(0).toUpperCase() : 'A';

  return (
    <div className="h-screen w-full flex flex-col md:flex-row text-gray-800 antialiased overflow-hidden bg-gray-50">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-full shrink-0">
        {/* Brand Logo Header */}
        <div className="p-6 flex items-center gap-2">
          <div className="bg-gray-900 p-1.5 rounded-lg text-white">
            <Box className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight">IMPOISKU</span>
        </div>

        <div className="px-4 pb-2 text-xs font-semibold text-gray-400 mt-2 uppercase tracking-wider">
          Menu
        </div>
        
        {/* Navigation Links */}
        <nav className="flex-1 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 ${getNavClass(item.id)}`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 text-red-500 hover:bg-red-50 mt-4"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Keluar</span>
          </button>
        </nav>

        {/* User Account Panel at bottom */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => onNavigate('account')}
            className="w-full flex items-center gap-3 p-2 border border-gray-100 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold overflow-hidden shrink-0">
              {user.logoUrl ? (
                <img src={user.logoUrl} alt="Logo Brand" className="w-full h-full object-cover" />
              ) : (
                userInitial
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
            <Settings className="w-4 h-4 text-gray-400 shrink-0" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-white pb-16 md:pb-0">
        {/* Top Header Mobile */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-2">
            <div className="bg-gray-900 p-1.5 rounded-md text-white">
              <Box className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg">IMPOISKU</span>
          </div>
          <button
            onClick={() => onNavigate('account')}
            className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center font-bold text-gray-600"
          >
            {user.logoUrl ? (
              <img src={user.logoUrl} alt="Logo Brand" className="w-full h-full object-cover" />
            ) : (
              userInitial
            )}
          </button>
        </div>

        {/* Dynamic Content Page */}
        <div className="flex-1 overflow-y-auto w-full relative">
          {children}
        </div>
      </main>

      {/* Bottom Navigation Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 flex justify-around py-3 pb-safe z-40">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-1 focus:outline-none ${getMobileNavClass(item.id)}`}
            >
              <Icon className="w-6 h-6 shrink-0" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
