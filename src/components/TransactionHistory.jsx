'use client';

import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Edit2, Trash2, Clock, Lock, TrendingUp, TrendingDown, ArrowLeftRight } from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import { EditTransactionModal } from './EditTransactionModal';
import { useToast } from './Toast';
import { useTheme } from '../context/ThemeContext';

const CATEGORY_EMOJIS = {
  salary: '💰', bonus: '🎁', investment: '📈', other: '📦',
  fuel: '⛽', food: '🍔', movie: '🎬', loan: '🏦',
  medical: '🏥', utilities: '💡', transport: '🚗', shopping: '🛍️'
};

export const TransactionHistory = ({ showRecent = false, onRefresh }) => {
  const { transactions, fetchTransactions, deleteTransaction } = useTransactions();
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [now, setNow] = useState(new Date());
  const { addToast } = useToast();
  const { isDark } = useTheme();

  useEffect(() => {
    fetchTransactions();

    // Update "now" every minute for countdown
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  const displayTransactions = showRecent ? transactions.slice(0, 5) : transactions;

  const handleExportCSV = () => {
    if (transactions.length === 0) return;

    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Account', 'Division'];
    const csvContent = transactions.map(t => [
      new Date(t.transactionDate).toLocaleDateString(),
      t.type,
      t.category,
      `"${t.description}"`, // Quote description to handle commas
      t.amount,
      t.account,
      t.division
    ].join(','));

    const csvString = [headers.join(','), ...csvContent].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    addToast('Transaction history exported!', 'success');
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await deleteTransaction(id);
        addToast('Transaction deleted', 'success');
        if (onRefresh) onRefresh();
      } catch (error) {
        addToast(error.message, 'error');
      }
    }
  };

  const handleEditClose = () => {
    setEditingTransaction(null);
    if (onRefresh) onRefresh();
  };

  const isEditable = (transaction) => {
    const createdTime = new Date(transaction.createdAt);
    const expiryTime = new Date(createdTime.getTime() + 12 * 60 * 60 * 1000);
    return now < expiryTime;
  };

  const getTimeRemaining = (transaction) => {
    const createdTime = new Date(transaction.createdAt);
    const expiryTime = new Date(createdTime.getTime() + 12 * 60 * 60 * 1000);
    const remaining = expiryTime - now;

    if (remaining <= 0) return null;

    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

    return { hours, minutes, percentage: (remaining / (12 * 60 * 60 * 1000)) * 100 };
  };

  const getTimeColor = (time) => {
    if (!time) return '';
    if (time.hours >= 6) return 'text-emerald-500 bg-emerald-500/10';
    if (time.hours >= 2) return 'text-amber-500 bg-amber-500/10';
    return 'text-rose-500 bg-rose-500/10';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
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

  const getTypeIcon = (type) => {
    if (type === 'income') return TrendingUp;
    if (type === 'expense') return TrendingDown;
    return ArrowLeftRight;
  };

  if (displayTransactions.length === 0) {
    return (
      <div className="p-12 text-center flex flex-col items-center justify-center animate-fade-in">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 wave-effect ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
          <div className="text-4xl">🍃</div>
        </div>
        <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>No Transactions Yet</h3>
        <p className={`mb-6 max-w-xs mx-auto ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Start tracking your financial journey by adding your first income or expense.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Export Button Header - Only show if not "recent view" */}
      {!showRecent && (
        <div className="flex justify-end px-4 py-2">
          <button
            onClick={handleExportCSV}
            className={`text-sm font-medium hover:underline flex items-center gap-1 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}
          >
            Download CSV
          </button>
        </div>
      )}

      <div className={`divide-y ${isDark ? 'divide-white/5' : 'divide-gray-100'}`}>
        {displayTransactions.map((transaction) => {
          const canEdit = isEditable(transaction);
          const timeRemaining = getTimeRemaining(transaction);
          const TypeIcon = getTypeIcon(transaction.type);

          return (
            <div
              key={transaction._id}
              className={`p-4 flex items-center gap-4 group transition-all ${isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50'} ${transaction.type === 'income'
                ? 'transaction-income'
                : 'transaction-expense'
                }`}
            >
              {/* Type Icon */}
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${transaction.type === 'income'
                ? 'bg-emerald-500/20 text-emerald-400'
                : transaction.type === 'expense'
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-blue-500/20 text-blue-400'
                }`}>
                <TypeIcon size={20} />
              </div>

              {/* Details - takes remaining space */}
              <div className="flex-1 min-w-0 overflow-hidden">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg flex-shrink-0">{CATEGORY_EMOJIS[transaction.category] || '📦'}</span>
                  <p className={`font-semibold truncate ${isDark ? 'text-white' : 'text-gray-800'}`}>
                    {transaction.description}
                  </p>

                  {/* Division Tag */}
                  <span className={`hidden sm:inline-flex px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${transaction.division === 'Personal'
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-purple-500/20 text-purple-400'
                    }`}>
                    {transaction.division === 'Personal' ? '🏠' : '🏢'}
                  </span>
                </div>

                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  <span className="capitalize">{transaction.category}</span>
                  <span className="mx-1">•</span>
                  <span>{transaction.account}</span>
                  <span className="mx-1">•</span>
                  <span>{formatDate(transaction.transactionDate)}</span>
                </div>
              </div>

              {/* Amount & Status - Vertical layout, fixed width for alignment */}
              <div className="flex-shrink-0 flex flex-col items-end gap-1" style={{ width: '140px' }}>
                <p className={`text-lg font-bold whitespace-nowrap ${transaction.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toLocaleString('en-IN')}
                </p>

                {/* Edit Time Indicator - Below amount */}
                {canEdit && timeRemaining ? (
                  <div className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${getTimeColor(timeRemaining)}`}>
                    <Clock size={10} />
                    <span>{timeRemaining.hours}h {timeRemaining.minutes}m</span>
                  </div>
                ) : (
                  <div className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${isDark ? 'bg-gray-500/10 text-gray-500' : 'bg-gray-100 text-gray-400'}`}>
                    <Lock size={10} />
                    <span>Locked</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className={`flex gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity ${!canEdit ? 'hidden' : ''}`} style={{ width: '70px' }}>
                <button
                  onClick={() => setEditingTransaction(transaction)}
                  className="p-2 rounded-lg hover:bg-indigo-500/20 text-gray-400 hover:text-indigo-400 transition-colors"
                  title="Edit"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(transaction._id)}
                  className="p-2 rounded-lg hover:bg-rose-500/20 text-gray-400 hover:text-rose-400 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

          );
        })}
      </div>

      {/* Edit Modal - Rendered via Portal to escape overflow-hidden */}
      {editingTransaction && ReactDOM.createPortal(
        <EditTransactionModal
          transaction={editingTransaction}
          onClose={handleEditClose}
        />,
        document.body
      )}
    </>
  );
};

export default TransactionHistory;
