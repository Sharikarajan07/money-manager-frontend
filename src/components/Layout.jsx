'use client';

import React from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  BarChart3,
  Wallet,
  LogOut,
  Sun,
  Moon,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { accountAPI, dashboardAPI } from '../api/client'; // Import APIs

const NAV_ITEMS = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/transactions', icon: Receipt, label: 'Transactions' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/accounts', icon: Wallet, label: 'Accounts' },
];

const ROUTE_TITLES = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/analytics': 'Analytics',
  '/accounts': 'Accounts',
};

export const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [totalBalance, setTotalBalance] = React.useState(0);
  const [budgetInfo, setBudgetInfo] = React.useState({ limit: 0, spent: 0 });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [accRes, dashRes] = await Promise.all([
          accountAPI.getAll(),
          dashboardAPI.getSummary('monthly')
        ]);

        // Calculate Total Balance from Accounts
        const accounts = accRes.data.data;
        const balance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
        setTotalBalance(balance);

        // Get Budget Info
        const limit = parseInt(localStorage.getItem('monthly_budget') || '50000');
        const spent = dashRes.data.data.totalExpenses || 0;
        setBudgetInfo({ limit, spent });

      } catch (error) {
        console.error("Failed to load sidebar data", error);
      }
    };
    fetchData();
  }, [location.pathname]); // Refresh on route change to keep updated

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const currentTitle = ROUTE_TITLES[location.pathname] || 'Dashboard';

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar - Theme aware */}
      <aside className={`hidden md:flex flex-col w-64 ${isDark
        ? 'bg-[#0f0f1a] border-r border-white/10'
        : 'bg-white border-r border-gray-200 shadow-lg'}`}>
        {/* Logo */}
        <div className={`p-6 border-b ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Money</h1>
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Manager</p>
            </div>
          </div>
        </div>

        {/* Balance Summary */}
        <div className="p-4">
          <div className={`rounded-xl p-4 border ${isDark
            ? 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-indigo-500/30'
            : 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200'}`}>
            <p className={`text-xs uppercase tracking-wider mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Total Balance</p>
            <p className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              ₹{totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <div className="mt-3">
              <div className="flex justify-between text-xs mb-1">
                <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>Monthly Budget</span>
                <span className={`${budgetInfo.spent > budgetInfo.limit ? 'text-rose-500' : 'text-emerald-500'}`}>
                  {Math.min(100, (budgetInfo.spent / budgetInfo.limit) * 100).toFixed(0)}%
                </span>
              </div>
              <div className={`h-2 rounded-full ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                <div
                  className={`h-full rounded-full ${budgetInfo.spent > budgetInfo.limit ? 'bg-rose-500' : 'bg-gradient-to-r from-emerald-400 to-green-500'}`}
                  style={{ width: `${Math.min(100, (budgetInfo.spent / budgetInfo.limit) * 100)}%` }}
                ></div>
              </div>
              <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                ₹{budgetInfo.spent.toLocaleString()} of ₹{budgetInfo.limit.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-2">
          <p className={`text-xs uppercase tracking-wider px-3 mb-3 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Menu</p>
          <div className="space-y-1">
            {NAV_ITEMS.map(({ path, icon: Icon, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${isActive
                    ? isDark
                      ? 'bg-indigo-500/20 text-white font-medium border-l-4 border-indigo-500'
                      : 'bg-indigo-50 text-indigo-600 font-medium border-l-4 border-indigo-500'
                    : isDark
                      ? 'text-gray-400 hover:text-white hover:bg-white/5'
                      : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'
                  }`
                }
              >
                <Icon size={20} className="group-hover:scale-110 transition-transform" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Theme Toggle */}
        <div className={`px-4 py-3 border-t ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${isDark
              ? 'text-gray-400 hover:text-white hover:bg-white/5'
              : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'}`}
          >
            <span className="flex items-center gap-3">
              {isDark ? <Moon size={20} /> : <Sun size={20} className="text-amber-500" />}
              <span>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
            </span>
            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${isDark ? 'bg-indigo-600' : 'bg-amber-400'}`}>
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isDark ? '' : 'translate-x-4'}`}></div>
            </div>
          </button>
        </div>

        {/* User Section */}
        <div className={`p-4 border-t ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate ${isDark ? 'text-white' : 'text-gray-800'}`}>{user?.name || 'User'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className={`mt-2 w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${isDark
              ? 'text-gray-400 hover:text-rose-400 hover:bg-rose-500/10'
              : 'text-gray-600 hover:text-rose-500 hover:bg-rose-50'}`}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className={`px-6 py-4 flex items-center justify-between backdrop-blur-xl border-b ${isDark
          ? 'bg-[#0a0a12]/80 border-white/10'
          : 'bg-white/80 border-gray-100'}`}>
          <div>
            <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{currentTitle}</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Welcome back, there! 👋</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className={`text-xs uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Today</p>
              <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>{dateStr}</p>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
};

export default Layout;
