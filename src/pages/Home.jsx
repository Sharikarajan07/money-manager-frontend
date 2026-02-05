'use client';

import React, { useState, useEffect } from 'react';
import { Plus, X, TrendingUp, TrendingDown, ArrowLeftRight, Calendar } from 'lucide-react';
import { dashboardAPI } from '../api/client';
import { Dashboard } from '../components/Dashboard';
import { TransactionHistory } from '../components/TransactionHistory';
import { TransactionModal } from '../components/TransactionModal';
import { useToast } from '../components/Toast';
import { useTheme } from '../context/ThemeContext';
import { useTransactions } from '../context/TransactionContext';

// Expandable FAB Component
const ExpandableFAB = ({ onAddIncome, onAddExpense, onTransfer }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isDark } = useTheme();

  const fabItems = [
    {
      label: 'Add Income',
      icon: TrendingUp,
      onClick: onAddIncome,
      gradient: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-500/30',
    },
    {
      label: 'Add Expense',
      icon: TrendingDown,
      onClick: onAddExpense,
      gradient: 'from-rose-500 to-pink-600',
      shadow: 'shadow-rose-500/30',
    },
    {
      label: 'Transfer',
      icon: ArrowLeftRight,
      onClick: onTransfer,
      gradient: 'from-blue-500 to-indigo-600',
      shadow: 'shadow-blue-500/30',
    },
  ];



  return (
    <div className="fab-container">
      <div className={`fab-menu ${isOpen ? 'open' : ''}`}>
        {/* Standard Actions */}
        {fabItems.map(({ label, icon: Icon, onClick, gradient, shadow }) => (
          <div
            key={label}
            onClick={() => { onClick(); setIsOpen(false); }}
            className={`fab-item bg-gradient-to-r ${gradient} text-white shadow-lg ${shadow}`}
          >
            <Icon size={18} />
            <span className="font-medium">{label}</span>
          </div>
        ))}
      </div>

      <div
        className="fab-main"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Plus
          size={26}
          className={`text-white transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
        />
      </div>
    </div>
  );
};

// Period Selector
const PeriodSelector = ({ selected, onChange, isDark }) => {
  const periods = [
    { value: 'weekly', label: 'This Week', icon: Calendar },
    { value: 'monthly', label: 'This Month', icon: Calendar },
    { value: 'yearly', label: 'This Year', icon: Calendar },
  ];

  return (
    <div className="flex gap-2">
      {periods.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${selected === value
            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
            : isDark
              ? 'glass-card hover:bg-white/10 text-gray-400'
              : 'bg-white/80 hover:bg-white text-gray-600 border border-gray-200/50'
            }`}
        >
          <Icon size={14} />
          {label}
        </button>
      ))}
    </div>
  );
};

export const Home = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('expense');
  const [period, setPeriod] = useState('monthly');
  const { addToast } = useToast();
  const { isDark } = useTheme();
  const { addTransaction, deleteTransaction } = useTransactions();

  const fetchDashboard = async () => {
    try {
      const response = await dashboardAPI.getSummary(period);
      const apiData = response.data.data;
      setDashboardData({
        income: apiData.totalIncome || 0,
        expense: apiData.totalExpenses || 0,
        balance: apiData.balance || 0,
        transactions: apiData.transactions || [],
      });
    } catch (error) {
      addToast('Failed to load dashboard', 'error');
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [period]);

  const handleAddIncome = () => {
    setModalType('income');
    setShowModal(true);
  };

  const handleAddExpense = () => {
    setModalType('expense');
    setShowModal(true);
  };

  const handleTransfer = () => {
    window.location.href = '/accounts';
  };


  const handleTransactionAdded = () => {
    setShowModal(false);
    fetchDashboard();
    addToast('Transaction added successfully!', 'success');
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Period Selector */}
      <div className="flex justify-end animate-fade-in-up">
        <PeriodSelector selected={period} onChange={setPeriod} isDark={isDark} />
      </div>

      {/* Dashboard */}
      <Dashboard data={dashboardData} />

      {/* Recent Transactions */}
      <div className="glass-card rounded-2xl overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
        <div className={`p-6 border-b ${isDark ? 'border-white/10' : 'border-gray-200/50'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-theme-primary">Recent Transactions</h2>
              <p className="text-sm text-theme-secondary">Your latest financial activities</p>
            </div>
            <a
              href="/transactions"
              className="text-sm text-indigo-500 hover:text-indigo-400 font-medium transition-colors"
            >
              View All →
            </a>
          </div>
        </div>
        <TransactionHistory showRecent={true} onRefresh={fetchDashboard} />
      </div>

      {/* FAB */}
      <ExpandableFAB
        onAddIncome={handleAddIncome}
        onAddExpense={handleAddExpense}
        onTransfer={handleTransfer}
      />

      {/* Transaction Modal */}
      {showModal && (
        <TransactionModal
          initialType={modalType}
          onClose={() => setShowModal(false)}
          onSuccess={handleTransactionAdded}
        />
      )}
    </div>
  );
};

export default Home;
