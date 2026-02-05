'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { analyticsAPI } from '../api/client';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, PieChart as PieIcon, BarChart3, Activity } from 'lucide-react';

// Color palettes
const CATEGORY_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6'];
const DIVISION_COLORS = { Personal: '#6366f1', Business: '#8b5cf6', Office: '#f59e0b' };

export function Analytics() {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const [analytics, setAnalytics] = useState({
    categoryData: null,
    divisionData: null,
    monthlyData: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const [categoryRes, divisionRes, monthlyRes] = await Promise.all([
          analyticsAPI.categoryWise(),
          analyticsAPI.divisionWise(),
          analyticsAPI.monthlyBreakdown(),
        ]);
        
        setAnalytics({
          categoryData: categoryRes.data,
          divisionData: divisionRes.data,
          monthlyData: monthlyRes.data,
        });
        setError(null);
      } catch (err) {
        console.error('Error fetching analytics:', err);
        setError('Failed to load analytics data');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchAnalytics();
    } else {
      setLoading(false);
    }
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-screen">
        <div className={`text-lg font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>
          Loading analytics...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full min-h-screen">
        <div className="text-lg text-red-500 font-medium">{error}</div>
      </div>
    );
  }

  // Prepare data for charts
  const categoryChartData = analytics.categoryData?.data 
    ? Object.entries(analytics.categoryData.data).map(([name, value]) => ({
        name,
        value,
        count: 1
      }))
    : [];

  const divisionChartData = analytics.divisionData?.data
    ? Object.entries(analytics.divisionData.data).map(([name, values]) => ({
        name,
        income: values.income || 0,
        expense: values.expense || 0,
        net: (values.income || 0) - (values.expense || 0)
      }))
    : [];

  const monthlyChartData = analytics.monthlyData?.data
    ? Object.entries(analytics.monthlyData.data).map(([month, values]) => ({
        month,
        income: values.income || 0,
        expense: values.expense || 0
      })).sort((a, b) => a.month.localeCompare(b.month))
    : [];

  // Calculate totals for summary cards
  const totalIncome = divisionChartData.reduce((sum, item) => sum + item.income, 0);
  const totalExpense = divisionChartData.reduce((sum, item) => sum + item.expense, 0);
  const netBalance = totalIncome - totalExpense;

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-3 rounded-lg shadow-lg border ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <p className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {label || payload[0].name}
          </p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: ₹{entry.value?.toFixed(2)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Custom label for pie chart - positioned outside
  const renderOutsideLabel = ({ cx, cy, midAngle, outerRadius, percent, name }) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 30;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill={isDark ? '#e5e7eb' : '#374151'}
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="text-xs font-medium"
      >
        {`${name} ${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Analytics Dashboard
        </h1>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Visual insights into your financial activities
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-6 rounded-xl shadow-lg border ${
          isDark ? 'bg-gradient-to-br from-emerald-500/20 to-green-500/20 border-emerald-500/30' : 'bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <h3 className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Total Income</h3>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            ₹{totalIncome.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </div>

        <div className={`p-6 rounded-xl shadow-lg border ${
          isDark ? 'bg-gradient-to-br from-rose-500/20 to-red-500/20 border-rose-500/30' : 'bg-gradient-to-br from-rose-50 to-red-50 border-rose-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <h3 className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Total Expenses</h3>
            <TrendingDown className="w-5 h-5 text-rose-500" />
          </div>
          <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            ₹{totalExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </div>

        <div className={`p-6 rounded-xl shadow-lg border ${
          isDark ? 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-indigo-500/30' : 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <h3 className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Net Balance</h3>
            <Wallet className="w-5 h-5 text-indigo-500" />
          </div>
          <p className={`text-3xl font-bold ${netBalance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            ₹{netBalance.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category-wise Expense Pie Chart */}
        {categoryChartData.length > 0 && (
          <div className={`p-6 rounded-xl shadow-lg border ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-2 rounded-lg ${isDark ? 'bg-purple-500/20' : 'bg-purple-100'}`}>
                <PieIcon className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Category-wise Expenses
                </h2>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Spending breakdown by category
                </p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={{
                    stroke: isDark ? '#6b7280' : '#9ca3af',
                    strokeWidth: 1
                  }}
                  label={renderOutsideLabel}
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Division-wise Bar Chart */}
        {divisionChartData.length > 0 && (
          <div className={`p-6 rounded-xl shadow-lg border ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-2 rounded-lg ${isDark ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
                <BarChart3 className="w-5 h-5 text-indigo-500" />
              </div>
              <div>
                <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Division-wise Analysis
                </h2>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Income vs Expenses by division
                </p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={divisionChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                <XAxis 
                  dataKey="name" 
                  stroke={isDark ? '#9ca3af' : '#6b7280'}
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke={isDark ? '#9ca3af' : '#6b7280'}
                  style={{ fontSize: '12px' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ 
                    color: isDark ? '#fff' : '#000',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="income" fill="#10b981" name="Income" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expense" fill="#ef4444" name="Expense" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Monthly Trend Line Chart */}
      {monthlyChartData.length > 0 && (
        <div className={`p-6 rounded-xl shadow-lg border ${
          isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
        }`}>
          <div className="flex items-center gap-3 mb-6">
            <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
              <Activity className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Monthly Trend
              </h2>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Income and expense trends over time
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={monthlyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
              <XAxis 
                dataKey="month" 
                stroke={isDark ? '#9ca3af' : '#6b7280'}
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke={isDark ? '#9ca3af' : '#6b7280'}
                style={{ fontSize: '12px' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ 
                  color: isDark ? '#fff' : '#000',
                  fontSize: '12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="income" 
                stroke="#10b981" 
                strokeWidth={3}
                name="Income"
                dot={{ fill: '#10b981', r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line 
                type="monotone" 
                dataKey="expense" 
                stroke="#ef4444" 
                strokeWidth={3}
                name="Expense"
                dot={{ fill: '#ef4444', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Empty State */}
      {categoryChartData.length === 0 && divisionChartData.length === 0 && monthlyChartData.length === 0 && (
        <div className={`p-12 rounded-xl shadow-lg border text-center ${
          isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
        }`}>
          <div className="text-6xl mb-4">📊</div>
          <p className={`text-lg font-medium mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            No analytics data available
          </p>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Add some transactions to see beautiful charts and insights
          </p>
        </div>
      )}
    </div>
  );
}
