'use client';

import React, { useState } from 'react';
import { Search, Filter, SlidersHorizontal, Calendar, X, TrendingUp, TrendingDown, ArrowLeftRight, Download, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useTransactions } from '../context/TransactionContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/Toast';

const CATEGORIES = [
  'salary', 'bonus', 'investment', 'fuel', 'food', 'movie',
  'loan', 'medical', 'utilities', 'transport', 'shopping', 'other'
];

const CATEGORY_EMOJIS = {
  salary: '💰', bonus: '🎁', investment: '📈', other: '📦',
  fuel: '⛽', food: '🍔', movie: '🎬', loan: '🏦',
  medical: '🏥', utilities: '💡', transport: '🚗', shopping: '🛍️'
};

export const Filters = () => {
  const [filters, setFilters] = useState({
    category: '',
    division: '',
    account: '',
    searchDesc: '',
    startDate: '',
    endDate: '',
  });
  const [showFilters, setShowFilters] = useState(true);
  const { transactions, fetchTransactions } = useTransactions();
  const { isDark } = useTheme();
  const { addToast } = useToast();

  React.useEffect(() => {
    fetchTransactions();
  }, []);

  const handleExportExcel = () => {
    if (transactions.length === 0) {
      addToast('No transactions to export', 'error');
      return;
    }

    // Format data for Excel
    const dataToExport = transactions.map(t => ({
      Date: new Date(t.transactionDate).toLocaleDateString(),
      Type: t.type,
      Category: t.category,
      Description: t.description,
      Amount: t.amount,
      Account: t.account,
      Division: t.division
    }));

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Transactions");

    // Generate Excel file
    XLSX.writeFile(wb, `transactions_export_${new Date().toISOString().split('T')[0]}.xlsx`);
    addToast('Transactions exported to Excel!', 'success');
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = () => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== '')
    );
    fetchTransactions(params);
  };

  const handleReset = () => {
    setFilters({
      category: '',
      division: '',
      account: '',
      searchDesc: '',
      startDate: '',
      endDate: '',
    });
    fetchTransactions();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return `Today, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const activeFiltersCount = Object.values(filters).filter(v => v !== '').length;

  const getTypeIcon = (type) => {
    if (type === 'income') return TrendingUp;
    if (type === 'expense') return TrendingDown;
    return ArrowLeftRight;
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Filter Toggle Button */}
      <div className="flex justify-end animate-fade-in-up">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 font-medium rounded-xl transition-all ${showFilters
            ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
            : isDark ? 'glass-card text-gray-400 hover:text-white' : 'bg-white/80 text-gray-600 hover:text-gray-800'
            }`}
        >
          <Filter size={18} />
          Filters
          {activeFiltersCount > 0 && (
            <span className="px-2 py-0.5 bg-indigo-500 text-white text-xs rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className={`glass-card rounded-2xl p-6 space-y-5 animate-fade-in-up ${isDark ? '' : 'bg-white/90'}`}>
          <div className="flex items-center justify-between">
            <h2 className={`text-lg font-semibold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
              <SlidersHorizontal size={20} className="text-indigo-400" />
              Filter Transactions
            </h2>
            {activeFiltersCount > 0 && (
              <button
                onClick={handleReset}
                className={`text-sm flex items-center gap-1 transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <X size={14} />
                Clear all
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Search */}
            <div className="lg:col-span-3">
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Search Description</label>
              <div className="relative">
                <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} size={18} />
                <input
                  type="text"
                  name="searchDesc"
                  value={filters.searchDesc}
                  onChange={handleFilterChange}
                  className={`w-full pl-11 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all ${isDark
                    ? 'glass-card border border-white/10 text-white placeholder-gray-500'
                    : 'bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400'
                    }`}
                  placeholder="Search transactions..."
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Category</label>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className={`w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all ${isDark
                  ? 'glass-card border border-white/10 text-white bg-transparent'
                  : 'bg-gray-50 border border-gray-200 text-gray-800'
                  }`}
              >
                <option value="" className={isDark ? 'bg-slate-800' : ''}>All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className={isDark ? 'bg-slate-800' : ''}>
                    {CATEGORY_EMOJIS[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Division */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Division</label>
              <select
                name="division"
                value={filters.division}
                onChange={handleFilterChange}
                className={`w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all ${isDark
                  ? 'glass-card border border-white/10 text-white bg-transparent'
                  : 'bg-gray-50 border border-gray-200 text-gray-800'
                  }`}
              >
                <option value="" className={isDark ? 'bg-slate-800' : ''}>All Divisions</option>
                <option value="Personal" className={isDark ? 'bg-slate-800' : ''}>🏠 Personal</option>
                <option value="Office" className={isDark ? 'bg-slate-800' : ''}>🏢 Office</option>
              </select>
            </div>

            {/* Account */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Account</label>
              <select
                name="account"
                value={filters.account}
                onChange={handleFilterChange}
                className={`w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all ${isDark
                  ? 'glass-card border border-white/10 text-white bg-transparent'
                  : 'bg-gray-50 border border-gray-200 text-gray-800'
                  }`}
              >
                <option value="" className={isDark ? 'bg-slate-800' : ''}>All Accounts</option>
                <option value="Cash" className={isDark ? 'bg-slate-800' : ''}>💵 Cash</option>
                <option value="Bank" className={isDark ? 'bg-slate-800' : ''}>🏦 Bank</option>
                <option value="Wallet" className={isDark ? 'bg-slate-800' : ''}>💳 Wallet</option>
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className={`block text-sm font-medium mb-2 flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <Calendar size={14} />
                From Date
              </label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                className={`w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all ${isDark
                  ? 'glass-card border border-white/10 text-white'
                  : 'bg-gray-50 border border-gray-200 text-gray-800'
                  }`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <Calendar size={14} />
                To Date
              </label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                className={`w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all ${isDark
                  ? 'glass-card border border-white/10 text-white'
                  : 'bg-gray-50 border border-gray-200 text-gray-800'
                  }`}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleApplyFilters}
              className="flex-1 px-4 py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/30 hover:shadow-xl"
            >
              Apply Filters
            </button>
            <button
              onClick={handleReset}
              className={`flex-1 px-4 py-3.5 font-semibold rounded-xl transition-colors border ${isDark
                ? 'glass-card hover:bg-white/10 text-gray-300 border-white/10'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-200'
                }`}
            >
              Reset
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      <div className={`glass-card rounded-2xl overflow-hidden animate-fade-in-up ${isDark ? '' : 'bg-white/90'}`} style={{ animationDelay: '0.1s' }}>
        <div className={`p-6 border-b flex items-center justify-between ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
          <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Results
            <span className={`ml-2 px-2.5 py-1 text-sm rounded-full ${isDark ? 'bg-white/10 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {transactions.length}
            </span>
          </h2>
          <button
            onClick={handleExportExcel}
            className={`flex items-center gap-2 text-sm font-medium hover:underline ${isDark ? 'text-emerald-400' : 'text-emerald-600'} ${transactions.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <FileSpreadsheet size={18} />
            Download Excel
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="p-16 text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
              <Search className={`w-8 h-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
            </div>
            <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>No Transactions Found</h3>
            <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>Try adjusting your filters or add some transactions</p>
          </div>
        ) : (
          <div className={`divide-y max-h-[500px] overflow-y-auto ${isDark ? 'divide-white/5' : 'divide-gray-100'}`}>
            {transactions.map((transaction, index) => {
              const TypeIcon = getTypeIcon(transaction.type);

              return (
                <div
                  key={transaction._id}
                  className={`p-4 flex items-center gap-4 transition-colors group ${isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50'}`}
                  style={{ animationDelay: `${index * 0.03}s` }}
                >
                  {/* Type Icon */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${transaction.type === 'income'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : transaction.type === 'expense'
                      ? 'bg-rose-500/20 text-rose-400'
                      : 'bg-blue-500/20 text-blue-400'
                    }`}>
                    <TypeIcon size={20} />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{CATEGORY_EMOJIS[transaction.category] || '📦'}</span>
                      <p className={`font-semibold truncate transition-colors ${isDark ? 'text-white group-hover:text-indigo-400' : 'text-gray-800 group-hover:text-indigo-600'}`}>
                        {transaction.description}
                      </p>
                    </div>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      <span className="capitalize">{transaction.category}</span>
                      <span className="mx-1">•</span>
                      {transaction.division}
                      <span className="mx-1">•</span>
                      {transaction.account}
                    </p>
                    <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{formatDate(transaction.transactionDate)}</p>
                  </div>

                  {/* Amount */}
                  <div className={`text-lg font-bold ${transaction.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                    {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Filters;
