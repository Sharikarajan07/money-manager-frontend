'use client';

import React, { createContext, useState, useCallback } from 'react';
import { transactionAPI } from '../api/client';

export const TransactionContext = createContext();

export const TransactionProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTransactions = useCallback(async (filters = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await transactionAPI.getAll(filters);
      setTransactions(response.data.data);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch transactions';
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchDashboard = useCallback(async (period = 'monthly') => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await transactionAPI.getDashboard(period);
      setDashboardData(response.data.data);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch dashboard data';
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addTransaction = useCallback(async (data) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await transactionAPI.create(data);
      setTransactions((prev) => [response.data.data, ...prev]);
      return response.data.data; // Return the full object including _id
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to add transaction';
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateTransaction = useCallback(async (id, data) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await transactionAPI.update(id, data);
      setTransactions((prev) =>
        prev.map((t) => (t._id === id ? response.data.data : t))
      );
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update transaction';
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    setIsLoading(true);
    setError(null);
    try {
      await transactionAPI.delete(id);
      setTransactions((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete transaction';
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        dashboardData,
        isLoading,
        error,
        fetchTransactions,
        fetchDashboard,
        addTransaction,
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const context = React.useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used within TransactionProvider');
  }
  return context;
};
