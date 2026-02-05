'use client';

import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, CreditCard, Banknote, Building2, X, TrendingUp, TrendingDown, Plus } from 'lucide-react';
import { accountAPI } from '../api/client';
import { useToast } from '../components/Toast';
import { useTheme } from '../context/ThemeContext';

const ACCOUNT_CONFIG = {
  Cash: {
    icon: Banknote,
    gradient: 'from-emerald-500 to-teal-600',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/20',
    emoji: '💵'
  },
  Bank: {
    icon: Building2,
    gradient: 'from-blue-500 to-indigo-600',
    color: 'text-blue-500',
    bg: 'bg-blue-500/20',
    emoji: '🏦'
  },
  Wallet: {
    icon: CreditCard,
    gradient: 'from-purple-500 to-violet-600',
    color: 'text-purple-500',
    bg: 'bg-purple-500/20',
    emoji: '💳'
  },
};

export const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [transferData, setTransferData] = useState({
    fromAccount: '',
    toAccount: '',
    amount: '',
  });
  const [newAccountData, setNewAccountData] = useState({
    accountName: '',
    initialBalance: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();
  const { isDark } = useTheme();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await accountAPI.getAll();
      setAccounts(response.data.data);
    } catch (error) {
      addToast('Failed to load accounts', 'error');
    }
  };

  const handleTransferChange = (e) => {
    const { name, value } = e.target;
    setTransferData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setNewAccountData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (transferData.fromAccount === transferData.toAccount) {
        addToast('Cannot transfer to the same account', 'error');
        setIsLoading(false);
        return;
      }

      await accountAPI.transfer({
        fromAccount: transferData.fromAccount,
        toAccount: transferData.toAccount,
        amount: parseFloat(transferData.amount),
      });

      addToast('Transfer successful!', 'success');
      setTransferData({ fromAccount: '', toAccount: '', amount: '' });
      setShowTransferModal(false);
      fetchAccounts();
    } catch (error) {
      addToast(error.response?.data?.message || 'Transfer failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await accountAPI.create({
        accountName: newAccountData.accountName,
        initialBalance: parseFloat(newAccountData.initialBalance) || 0,
      });

      addToast('Account created successfully!', 'success');
      setNewAccountData({ accountName: '', initialBalance: '' });
      setShowCreateModal(false);
      fetchAccounts();
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to create account', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);

  // Get accounts that haven't been created yet
  const existingAccountNames = accounts.map(acc => acc.accountName);
  const availableAccountTypes = ['Cash', 'Bank', 'Wallet'].filter(name => !existingAccountNames.includes(name));

  return (
    <div className="space-y-6 pb-8">
      {/* Action Buttons */}
      <div className="flex justify-end gap-3 animate-fade-in-up">
        {availableAccountTypes.length > 0 && (
          <button
            onClick={() => setShowCreateModal(true)}
            className={`flex items-center gap-2 px-5 py-3 font-semibold rounded-xl transition-all hover:scale-105 ${isDark
              ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30'
              : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200 border border-emerald-300'}`}
          >
            <Plus size={18} />
            Add Account
          </button>
        )}
        <button
          onClick={() => setShowTransferModal(true)}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 transition-all hover:scale-105"
        >
          <ArrowRightLeft size={18} />
          Transfer
        </button>
      </div>

      {/* Total Balance Card */}
      <div className="glass-card rounded-2xl p-6 animate-fade-in-up">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-theme-secondary mb-1">Total Balance</p>
            <p className={`text-4xl font-bold ${totalBalance >= 0 ? 'text-theme-primary' : 'text-rose-500'}`}>
              ₹{totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className={`p-4 rounded-2xl ${totalBalance >= 0 ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>
            {totalBalance >= 0 ? (
              <TrendingUp className="w-8 h-8 text-emerald-500" />
            ) : (
              <TrendingDown className="w-8 h-8 text-rose-500" />
            )}
          </div>
        </div>
      </div>

      {/* Account Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {accounts.length === 0 ? (
          <div className="col-span-3 glass-card rounded-2xl p-16 text-center animate-fade-in">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isDark ? 'bg-white/10' : 'bg-gray-100'}`}>
              <CreditCard className="w-8 h-8 text-theme-muted" />
            </div>
            <h3 className="text-xl font-semibold text-theme-primary mb-2">No Accounts Yet</h3>
            <p className="text-theme-secondary mb-4">Create an account to get started</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl shadow-lg"
            >
              Create First Account
            </button>
          </div>
        ) : (
          accounts.map((account, index) => {
            const config = ACCOUNT_CONFIG[account.accountName] || ACCOUNT_CONFIG.Cash;
            const Icon = config.icon;

            return (
              <div
                key={account._id}
                className="glass-card rounded-2xl overflow-hidden animate-fade-in-up group hover:scale-[1.02] transition-transform"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Gradient Header */}
                <div className={`h-2 bg-gradient-to-r ${config.gradient}`}></div>

                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{config.emoji}</span>
                      <h3 className="text-lg font-semibold text-theme-primary">{account.accountName}</h3>
                    </div>
                    <div className={`p-3 rounded-xl ${config.bg}`}>
                      <Icon size={20} className={config.color} />
                    </div>
                  </div>

                  <p className="text-sm text-theme-secondary mb-1">Available Balance</p>
                  {account.accountName === 'Cash' && (account.balance || 0) < 0 ? (
                    <p className="text-3xl font-bold text-rose-500">
                      No Cash
                    </p>
                  ) : (
                    <p className={`text-3xl font-bold ${(account.balance || 0) >= 0 ? 'text-theme-primary' : 'text-rose-500'}`}>
                      ₹{(account.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Account Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className={`rounded-3xl shadow-2xl w-full max-w-md animate-scale-in overflow-hidden ${isDark ? 'bg-gray-900 border border-white/10' : 'bg-white'}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
              <h2 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                <Plus className="text-emerald-600" size={24} />
                Create Account
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="p-6 space-y-5">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Account Type</label>
                <select
                  name="accountName"
                  value={newAccountData.accountName}
                  onChange={handleCreateChange}
                  required
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all ${isDark
                    ? 'bg-gray-800 border-white/10 text-white'
                    : 'bg-white border-gray-200 text-gray-800'
                    }`}
                >
                  <option value="" className={isDark ? 'bg-gray-800' : ''}>Select account type</option>
                  {availableAccountTypes.map((name) => (
                    <option key={name} value={name} className={isDark ? 'bg-gray-800' : ''}>
                      {ACCOUNT_CONFIG[name]?.emoji} {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Initial Balance (Optional)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">₹</span>
                  <input
                    type="number"
                    name="initialBalance"
                    value={newAccountData.initialBalance}
                    onChange={handleCreateChange}
                    min="0"
                    step="0.01"
                    className={`w-full pl-10 pr-4 py-3 text-lg border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all ${isDark
                      ? 'bg-gray-800 border-white/10 text-white placeholder-gray-500'
                      : 'bg-white border-gray-200 text-gray-800'
                      }`}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className={`flex-1 px-4 py-3.5 font-semibold rounded-xl transition-colors ${isDark
                    ? 'bg-white/10 text-gray-300 hover:bg-white/20'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 px-4 py-3.5 text-white bg-gradient-to-r from-emerald-500 to-teal-600 font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-emerald-500/30"
                >
                  {isLoading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className={`rounded-3xl shadow-2xl w-full max-w-md animate-scale-in overflow-hidden ${isDark ? 'bg-gray-900 border border-white/10' : 'bg-white'}`}>
            <div className={`p-6 border-b flex items-center justify-between ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
              <h2 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                <ArrowRightLeft className="text-blue-600" size={24} />
                Transfer Money
              </h2>
              <button
                onClick={() => setShowTransferModal(false)}
                className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
              >
                <X size={20} />
              </button>
            </div>

            {accounts.length < 2 ? (
              <div className="p-8 text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isDark ? 'bg-amber-500/20' : 'bg-amber-100'}`}>
                  <ArrowRightLeft className="w-8 h-8 text-amber-600" />
                </div>
                <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>Need Another Account</h3>
                <p className={`mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>You need at least 2 accounts to transfer money between them.</p>
                <button
                  onClick={() => { setShowTransferModal(false); setShowCreateModal(true); }}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl"
                >
                  Create Another Account
                </button>
              </div>
            ) : (
              <form onSubmit={handleTransfer} className="p-6 space-y-5">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>From Account</label>
                  <select
                    name="fromAccount"
                    value={transferData.fromAccount}
                    onChange={handleTransferChange}
                    required
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${isDark
                      ? 'bg-gray-800 border-white/10 text-white'
                      : 'bg-white border-gray-200 text-gray-800'
                      }`}
                  >
                    <option value="" className={isDark ? 'bg-gray-800' : ''}>Select account</option>
                    {accounts.map((acc) => (
                      <option key={acc._id} value={acc.accountName} className={isDark ? 'bg-gray-800' : ''}>
                        {ACCOUNT_CONFIG[acc.accountName]?.emoji} {acc.accountName} (₹{(acc.balance || 0).toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-center">
                  <div className={`p-3 rounded-full ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                    <ArrowRightLeft className="text-blue-600 rotate-90" size={20} />
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>To Account</label>
                  <select
                    name="toAccount"
                    value={transferData.toAccount}
                    onChange={handleTransferChange}
                    required
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${isDark
                      ? 'bg-gray-800 border-white/10 text-white'
                      : 'bg-white border-gray-200 text-gray-800'
                      }`}
                  >
                    <option value="" className={isDark ? 'bg-gray-800' : ''}>Select account</option>
                    {accounts.filter(acc => acc.accountName !== transferData.fromAccount).map((acc) => (
                      <option key={acc._id} value={acc.accountName} className={isDark ? 'bg-gray-800' : ''}>
                        {ACCOUNT_CONFIG[acc.accountName]?.emoji} {acc.accountName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">₹</span>
                    <input
                      type="number"
                      name="amount"
                      value={transferData.amount}
                      onChange={handleTransferChange}
                      required
                      step="0.01"
                      min="0"
                      className={`w-full pl-10 pr-4 py-3 text-lg border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${isDark
                        ? 'bg-gray-800 border-white/10 text-white placeholder-gray-500'
                        : 'bg-white border-gray-200 text-gray-800'
                        }`}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowTransferModal(false)}
                    className={`flex-1 px-4 py-3.5 font-semibold rounded-xl transition-colors ${isDark
                      ? 'bg-white/10 text-gray-300 hover:bg-white/20'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 px-4 py-3.5 text-white bg-gradient-to-r from-blue-500 to-indigo-600 font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-blue-500/30"
                  >
                    {isLoading ? 'Transferring...' : 'Transfer'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounts;
