
import React from 'react';
import type { View, SidebarProps, PermissionAction } from '../types';
import { DashboardIcon, TableIcon, MenuIcon, InventoryIcon, ReportsIcon, SettingsIcon, StaffIcon, CustomerIcon, ExpenseIcon, CloseIcon, SyncIcon } from './icons';
import permissionsService from '../services/permissions';

const themeClasses: Record<string, { active: string }> = {
    sky: { active: 'bg-sky-500' },
    indigo: { active: 'bg-indigo-500' },
    teal: { active: 'bg-teal-500' },
    rose: { active: 'bg-rose-500' },
};

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  activeColorClass: string;
}> = ({ icon, label, isActive, onClick, activeColorClass }) => (
  <button
    onClick={onClick}
    className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
      isActive
        ? `${activeColorClass} text-white shadow-lg`
        : 'text-slate-400 hover:bg-slate-700 hover:text-white'
    }`}
  >
    {icon}
    <span className="ml-4">{label}</span>
  </button>
);

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, settings, loggedInUser, onLogout, isOpen, setIsOpen, lastSyncTime, onSync, isSyncing }) => {
  // Fix: Changed JSX.Element to React.ReactNode to resolve "Cannot find namespace 'JSX'" error.
  const allNavItems: { id: View; label: string; icon: React.ReactNode; permission: PermissionAction }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon />, permission: 'viewDashboard' },
    { id: 'tables', label: 'Tables', icon: <TableIcon />, permission: 'viewTables' },
    { id: 'menu', label: 'Menu', icon: <MenuIcon />, permission: 'viewMenu' },
    { id: 'inventory', label: 'Inventory', icon: <InventoryIcon />, permission: 'viewInventory' },
    { id: 'staff', label: 'Staff', icon: <StaffIcon />, permission: 'viewStaff' },
    { id: 'customers', label: 'Customers', icon: <CustomerIcon />, permission: 'viewCustomers' },
    { id: 'expenses', label: 'Expenses', icon: <ExpenseIcon />, permission: 'viewExpenses' },
    { id: 'reports', label: 'Reports', icon: <ReportsIcon />, permission: 'viewReports' },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon />, permission: 'viewSettings' },
  ];

  const visibleNavItems = allNavItems.filter(item => permissionsService.can(loggedInUser, item.permission));
  
  const activeColorClass = settings ? (themeClasses[settings.theme.primaryColor]?.active || 'bg-sky-500') : 'bg-sky-500';
  const cafeName = settings ? settings.general.cafeName : 'Cafe RMS Pro';


  const handleNavClick = (view: View) => {
    setView(view);
    setIsOpen(false); // Close sidebar on navigation
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 z-30 md:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      ></div>
      <aside className={`w-64 flex-shrink-0 bg-slate-800 flex flex-col transform transition-transform fixed md:relative h-full z-40 inset-y-0 left-0 md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Header Section */}
        <div className="flex-shrink-0 p-4">
          <div className="flex items-center justify-between mb-4 px-2">
            <span className="text-2xl font-bold text-white tracking-wider hidden md:block">{cafeName}</span>
             <button onClick={() => setIsOpen(false)} className="md:hidden p-1 rounded-full hover:bg-slate-700 text-slate-400">
               <CloseIcon/>
             </button>
          </div>
        </div>

        {/* Scrollable Navigation Section */}
        <div className="flex-1 overflow-y-auto px-4">
          <nav className="space-y-2">
            {visibleNavItems.map((item) => (
              <NavItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                isActive={currentView === item.id}
                onClick={() => handleNavClick(item.id)}
                activeColorClass={activeColorClass}
              />
            ))}
          </nav>
        </div>
        
        {/* Footer Section */}
        <div className="flex-shrink-0 p-4">
          <div className="border-t border-slate-700 pt-4 mb-4 space-y-2">
              <div className="flex justify-between items-center px-2">
                  <div className="flex items-center space-x-2">
                      {isSyncing ? (
                          <>
                              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                              <span className="text-xs font-semibold text-yellow-400">Syncing...</span>
                          </>
                      ) : (
                          <>
                              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                              <span className="text-xs font-semibold text-green-400">Live</span>
                          </>
                      )}
                  </div>
                  <span className="text-xs text-slate-500">
                      {lastSyncTime ? lastSyncTime.toLocaleTimeString() : 'N/A'}
                  </span>
              </div>
               <button onClick={onSync} disabled={isSyncing} className="w-full flex items-center justify-center space-x-2 py-2 text-sm bg-sky-500/20 text-sky-300 rounded-lg hover:bg-sky-500/40 transition disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed">
                  <SyncIcon className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>Sync Now</span>
              </button>
          </div>
          <div className="border-t border-slate-700 pt-4">
            <div className="flex items-center space-x-3 p-2">
                <img src={loggedInUser.photo} alt={loggedInUser.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                    <p className="font-semibold text-white">{loggedInUser.name}</p>
                    <p className="text-xs text-slate-400">{loggedInUser.designation}</p>
                </div>
            </div>
            <button 
                onClick={onLogout}
                className="w-full mt-2 py-2 px-4 text-sm font-medium bg-red-600/50 text-red-300 rounded-lg hover:bg-red-600/80 hover:text-white transition-colors"
            >
                Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
