'use client';

import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, Wallet, ArrowUp, ArrowDown, ArrowRight,
  AlertCircle, Pencil, Check
} from 'lucide-react';
import { useToast } from './Toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useTheme } from '../context/ThemeContext';

// --- Components ---

const AlertCard = ({ type, message, isDark }) => {
  const styles = {
    warning: {
      bg: isDark ? 'bg-amber-500/10' : 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      iconColor: 'text-amber-500',
      icon: AlertCircle
    },
    danger: {
      bg: isDark ? 'bg-rose-500/10' : 'bg-rose-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      iconColor: 'text-rose-500',
      icon: AlertCircle
    },
    success: {
      bg: isDark ? 'bg-emerald-500/10' : 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      iconColor: 'text-emerald-500',
      icon: TrendingUp
    }
  };

  const style = styles[type] || styles.warning;
  const Icon = style.icon;

  return (
    <div className={`flex items-center gap-3 p-4 rounded-xl border ${style.bg} ${style.border} animate-fade-in`}>
      <Icon className={`w-5 h-5 flex-shrink-0 ${style.iconColor}`} />
      <p className={`text-sm font-medium ${isDark ? 'text-gray-200' : style.text}`}>{message}</p>
    </div>
  );
};

const MonthEndSummary = ({ income, expense, isDark }) => {
  const savings = income - expense;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;

  // Determine status
  let status = { label: 'Needs Improvement', color: 'text-rose-500', icon: TrendingDown };
  if (savingsRate >= 20) status = { label: 'Good Job!', color: 'text-emerald-500', icon: TrendingUp };
  else if (savingsRate > 0) status = { label: 'On Track', color: 'text-amber-500', icon: Wallet };

  return (
    <div className="glass-card rounded-2xl p-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-theme-primary">Month-End Summary</h3>
          <p className="text-sm text-theme-secondary">Projected savings based on current activity</p>
        </div>
        <div className={`p-2 rounded-lg ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
          <status.icon className={`w-5 h-5 ${status.color}`} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-theme-secondary mb-1">Total Saved</p>
          <p className={`text-xl font-bold ${savings >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            {savings >= 0 ? '+' : ''}₹{savings.toLocaleString('en-IN')}
          </p>
        </div>
        <div>
          <p className="text-xs text-theme-secondary mb-1">Savings Rate</p>
          <p className="text-xl font-bold text-theme-primary">
            {savingsRate.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${savingsRate > 0 ? 'bg-gradient-to-r from-emerald-400 to-teal-500' : 'bg-rose-500'
            }`}
          style={{ width: `${Math.max(0, Math.min(100, savingsRate))}%` }}
        ></div>
      </div>
      <p className={`text-xs mt-2 font-medium ${status.color} text-right`}>{status.label}</p>
    </div>
  );
};

// Financial Health Score Ring
const HealthScoreRing = ({ score, isDark }) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  const getColor = () => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#f97316';
    return '#ef4444';
  };

  const getLabel = () => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={getColor()}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            className="transition-all duration-1000 ease-out"
            style={{ filter: `drop-shadow(0 0 8px ${getColor()}50)` }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-2xl font-bold number-animate ${isDark ? 'text-white' : 'text-gray-800'}`}>{score}</span>
        </div>
      </div>
      <div>
        <p className="text-xs text-theme-muted uppercase tracking-wider">Financial Health</p>
        <p className="text-lg font-semibold" style={{ color: getColor() }}>{getLabel()}</p>
      </div>
    </div>
  );
};

// Custom Tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card-light px-4 py-3 rounded-xl shadow-lg">
        <p className="font-medium text-gray-800">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm font-semibold" style={{ color: entry.fill }}>
            {entry.name}: ₹{entry.value?.toLocaleString('en-IN')}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Loading Skeleton
const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-32 rounded-2xl skeleton" style={{ animationDelay: `${i * 0.1}s` }}></div>
      ))}
    </div>
    <div className="h-80 rounded-2xl skeleton" style={{ animationDelay: '0.3s' }}></div>
  </div>
);

export const Dashboard = ({ data }) => {
  const { isDark } = useTheme();

  // ALL useState hooks must be at the top, before any conditional logic
  const [alerts, setAlerts] = useState([]);
  const [budgetLimit, setBudgetLimit] = useState(() => {
    return parseInt(localStorage.getItem('monthly_budget') || '50000');
  });
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [newBudget, setNewBudget] = useState('');
  const { addToast } = useToast();

  const startEditing = () => {
    setNewBudget(budgetLimit.toString());
    setIsEditingBudget(true);
  };

  const saveBudget = () => {
    const value = parseInt(newBudget);
    if (value && value > 0) {
      setBudgetLimit(value);
      localStorage.setItem('monthly_budget', value.toString());
      setIsEditingBudget(false);
      addToast('Monthly budget updated!', 'success');
    } else {
      addToast('Please enter a valid budget', 'error');
    }
  };

  useEffect(() => {
    if (data) {
      generateAlerts(data);
    }
  }, [data]);

  const generateAlerts = (dashboardData) => {
    const newAlerts = [];
    const { income, expense, balance } = dashboardData;

    // 1. Expense > Income
    if (expense > income && income > 0) {
      newAlerts.push({
        type: 'danger',
        message: `⚠️ Alert: Your expenses (₹${expense.toLocaleString()}) have exceeded your income!`
      });
    }

    // 2. Low Balance Warning (if balance < 10% of income)
    if (balance < (income * 0.1) && balance > 0) {
      newAlerts.push({
        type: 'warning',
        message: '⚠️ Warning: Only 10% balance remaining relative to income.'
      });
    }

    // 3. Excellent Savings
    if (expense < (income * 0.5) && income > 0) {
      newAlerts.push({
        type: 'success',
        message: '🎉 Great job! You have saved more than 50% of your income.'
      });
    }

    setAlerts(newAlerts);
  };

  if (!data) {
    return <DashboardSkeleton />;
  }

  const { income = 0, expense = 0, balance = 0, transactions = [] } = data;
  const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;
  const healthScore = Math.min(100, Math.max(0, Math.round(50 + savingsRate)));

  const budgetUsage = Math.min(100, (expense / budgetLimit) * 100);
  const isOverBudget = expense > budgetLimit;

  const chartData = [
    { name: 'Income', value: income, color: '#10b981' },
    { name: 'Expense', value: expense, color: '#ef4444' },
  ];

  const stats = [
    {
      label: 'Total Income',
      value: income,
      icon: TrendingUp,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/20',
      trend: '+12%',
      trendUp: true,
    },
    {
      label: 'Total Expenses',
      value: expense,
      icon: TrendingDown,
      color: 'text-rose-500',
      bg: 'bg-rose-500/20',
      trend: '-5%',
      trendUp: false,
    },
    {
      label: 'Monthly Budget',
      value: budgetLimit,
      icon: Wallet,
      color: isOverBudget ? 'text-rose-500' : 'text-indigo-500',
      bg: isOverBudget ? 'bg-rose-500/20' : 'bg-indigo-500/20',
      isBudget: true,
      usage: budgetUsage,
      spent: expense
    },
    {
      label: 'Total Net Worth',
      value: balance,
      icon: Wallet,
      color: balance >= 0 ? 'text-emerald-500' : 'text-rose-500',
      bg: balance >= 0 ? 'bg-emerald-500/20' : 'bg-rose-500/20',
      isBalance: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Smart Alerts Section */}
      {alerts.length > 0 && (
        <div className="grid gap-3">
          {alerts.map((alert, idx) => (
            <AlertCard key={idx} type={alert.type} message={alert.message} isDark={isDark} />
          ))}
        </div>
      )}

      {/* Insight + Health Score Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Health Score */}
        <div className="glass-card rounded-2xl p-6 flex flex-wrap md:flex-nowrap items-center justify-between gap-4 animate-fade-in-up">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-theme-primary mb-1">Financial Health</h3>
            <p className="text-sm text-theme-secondary mb-4">Based on your savings rate & spending habits</p>
            <div className="mt-2">
              <p className="text-theme-secondary italic text-sm">"Consistent saving builds freedom."</p>
            </div>
          </div>
          <HealthScoreRing score={healthScore} isDark={isDark} />
        </div>

        {/* Right: Month-End Summary */}
        <MonthEndSummary income={income} expense={expense} isDark={isDark} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className="glass-card rounded-2xl p-5 animate-fade-in-up group hover:scale-[1.02] transition-transform"
            style={{ animationDelay: `${(index + 1) * 0.1}s` }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              {stat.isBudget ? (
                <div className={`text-sm font-medium ${stat.usage >= 100 ? 'text-rose-500' : 'text-indigo-500'}`}>
                  {stat.usage.toFixed(0)}%
                </div>
              ) : stat.trend && (
                <div className={`flex items-center gap-1 text-sm font-medium ${stat.trendUp ? 'text-emerald-500' : 'text-rose-500'
                  }`}>
                  {stat.trendUp ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                  {stat.trend}
                </div>
              )}
              {stat.isBalance && (
                <div className="flex items-center gap-1 text-emerald-500 text-sm font-medium">
                  <TrendingUp size={14} />
                  Healthy
                </div>
              )}
            </div>
            <p className="text-sm text-theme-secondary mb-1">{stat.label}</p>

            {stat.isBudget ? (
              <div>
                <div className="flex items-end gap-2 mb-2">
                  {isEditingBudget ? (
                    <div className="flex items-center gap-2 w-full">
                      <span className="text-xl font-bold text-theme-primary">₹</span>
                      <input
                        type="number"
                        value={newBudget}
                        onChange={(e) => setNewBudget(e.target.value)}
                        className="w-full bg-transparent border-b-2 border-indigo-500 text-xl font-bold text-theme-primary outline-none focus:border-indigo-600 transition-colors py-1"
                        autoFocus
                      />
                      <button
                        onClick={saveBudget}
                        className="p-1.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors"
                      >
                        <Check size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <p className={`text-2xl font-bold number-animate text-theme-primary`}>
                        ₹{stat.value.toLocaleString('en-IN')}
                      </p>
                      <button
                        onClick={startEditing}
                        className="p-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-theme-secondary hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg"
                        title="Edit Budget"
                      >
                        <Pencil size={14} />
                      </button>
                    </div>
                  )}
                </div>
                {/* Budget Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
                  <div
                    className={`h-1.5 rounded-full ${stat.usage >= 100 ? 'bg-rose-500' : 'bg-indigo-500'}`}
                    style={{ width: `${Math.min(100, (expense / (isEditingBudget ? (parseFloat(newBudget) || 1) : budgetLimit)) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-theme-secondary mt-1">
                  ₹{stat.spent.toLocaleString()} of ₹{isEditingBudget ? (parseFloat(newBudget) || 0).toLocaleString() : stat.value.toLocaleString()}
                </p>
              </div>
            ) : (
              <p className={`text-2xl font-bold number-animate text-theme-primary ${stat.isBalance && stat.value < 0 ? 'text-rose-500' : ''}`}>
                ₹{stat.value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="glass-card rounded-2xl p-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-theme-primary">Income vs Expenses</h3>
            <p className="text-sm text-theme-secondary">Visual breakdown of your finances</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-sm text-theme-secondary">Income</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500"></div>
              <span className="text-sm text-theme-secondary">Expenses</span>
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} barCategoryGap="30%">
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}
              vertical={false}
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
              tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }} />
            <Bar
              dataKey="value"
              radius={[8, 8, 0, 0]}
              maxBarSize={80}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
