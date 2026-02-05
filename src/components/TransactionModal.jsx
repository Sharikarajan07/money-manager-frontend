'use client';

import React, { useState, useEffect } from 'react';
import { X, Wallet, FileText, Calendar, Briefcase, Tag, TrendingUp, TrendingDown } from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from './Toast';

const CATEGORIES = {
    income: ['salary', 'bonus', 'investment', 'other'],
    expense: ['fuel', 'food', 'movie', 'loan', 'medical', 'utilities', 'transport', 'shopping', 'other'],
};

const CATEGORY_EMOJIS = {
    salary: '💰', bonus: '🎁', investment: '📈', other: '📦',
    fuel: '⛽', food: '🍔', movie: '🎬', loan: '🏦',
    medical: '🏥', utilities: '💡', transport: '🚗', shopping: '🛍️'
};

export const TransactionModal = ({ initialType = 'expense', onClose, onSuccess }) => {
    const { isDark } = useTheme();
    const [type, setType] = useState(initialType);
    const [formData, setFormData] = useState({
        amount: '',
        category: '',
        description: '',
        division: 'Personal',
        account: 'Cash',
        transactionDate: new Date().toISOString().split('T')[0],
        transactionTime: new Date().toTimeString().slice(0, 5),
    });
    const [isLoading, setIsLoading] = useState(false);
    const { addTransaction } = useTransactions();
    const { addToast } = useToast();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const dateTime = new Date(`${formData.transactionDate}T${formData.transactionTime}`);

            await addTransaction({
                type,
                amount: parseFloat(formData.amount),
                category: formData.category,
                description: formData.description || `${type} - ${formData.category}`,
                division: formData.division,
                account: formData.account,
                transactionDate: dateTime.toISOString(),
            });

            if (onSuccess) {
                onSuccess();
            } else {
                addToast('Transaction added successfully!', 'success');
                onClose();
            }
        } catch (error) {
            console.error('Transaction error:', error);
            addToast(error.message || 'Failed to add transaction', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                zIndex: 9999,
            }}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div
                style={{
                    backgroundColor: isDark ? '#1e293b' : 'white',
                    borderRadius: '24px',
                    width: '100%',
                    maxWidth: '420px',
                    maxHeight: '85vh',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{
                    padding: '16px 20px',
                    borderBottom: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                }}>
                    <div>
                        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: isDark ? '#fff' : '#111827', margin: 0 }}>
                            Add Transaction
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '8px',
                            borderRadius: '12px',
                            border: 'none',
                            background: isDark ? 'rgba(255,255,255,0.1)' : '#f3f4f6',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <X size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div style={{ overflowY: 'auto', flex: 1, padding: '16px 20px' }}>
                    {/* Type Selector */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                        <button
                            type="button"
                            onClick={() => setType('income')}
                            style={{
                                flex: 1,
                                padding: '12px',
                                borderRadius: '12px',
                                border: 'none',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                backgroundColor: type === 'income' ? '#d1fae5' : '#f3f4f6',
                                color: type === 'income' ? '#047857' : '#6b7280',
                            }}
                        >
                            <TrendingUp size={16} />
                            Income
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('expense')}
                            style={{
                                flex: 1,
                                padding: '12px',
                                borderRadius: '12px',
                                border: 'none',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                backgroundColor: type === 'expense' ? '#fee2e2' : '#f3f4f6',
                                color: type === 'expense' ? '#dc2626' : '#6b7280',
                            }}
                        >
                            <TrendingDown size={16} />
                            Expense
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* Amount */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#d1d5db' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <Wallet size={14} /> Amount
                            </label>
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280', fontSize: '18px', fontWeight: '600' }}>₹</span>
                                <input
                                    type="number"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleChange}
                                    required
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    style={{
                                        width: '100%',
                                        padding: '12px 12px 12px 32px',
                                        fontSize: '18px',
                                        fontWeight: '700',
                                        color: isDark ? '#fff' : '#111827',
                                        border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #d1d5db',
                                        borderRadius: '12px',
                                        outline: 'none',
                                        boxSizing: 'border-box',
                                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#fff',
                                    }}
                                />
                            </div>
                        </div>

                        {/* Category */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#d1d5db' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <Tag size={14} /> Category
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                                {CATEGORIES[type]?.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, category: cat }))}
                                        style={{
                                            padding: '10px 6px',
                                            borderRadius: '10px',
                                            border: formData.category === cat ? '2px solid #6366f1' : (isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e5e7eb'),
                                            backgroundColor: formData.category === cat ? '#eef2ff' : (isDark ? 'rgba(255,255,255,0.05)' : '#fff'),
                                            cursor: 'pointer',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: '4px',
                                            fontSize: '11px',
                                            fontWeight: '500',
                                            color: formData.category === cat ? '#4f46e5' : (isDark ? '#9ca3af' : '#6b7280'),
                                        }}
                                    >
                                        <span style={{ fontSize: '18px' }}>{CATEGORY_EMOJIS[cat] || '📦'}</span>
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#d1d5db' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <FileText size={14} /> Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Add notes..."
                                rows="3"
                                style={{
                                    width: '100%',
                                    padding: '10px 12px',
                                    fontSize: '14px',
                                    color: isDark ? '#fff' : '#111827',
                                    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #d1d5db',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    resize: 'none',
                                    boxSizing: 'border-box',
                                    fontFamily: 'inherit',
                                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#fff',
                                }}
                            />
                        </div>

                        {/* Division */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#d1d5db' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <Briefcase size={14} /> Division
                            </label>
                            <select
                                name="division"
                                value={formData.division}
                                onChange={handleChange}
                                style={{
                                    width: '100%',
                                    padding: '10px 12px',
                                    fontSize: '14px',
                                    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #d1d5db',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                    backgroundColor: isDark ? '#334155' : '#fff',
                                    color: isDark ? '#fff' : '#111827',
                                }}
                            >
                                <option value="Personal" style={{ backgroundColor: isDark ? '#334155' : '#fff', color: isDark ? '#fff' : '#111827' }}>Personal</option>
                                <option value="Office" style={{ backgroundColor: isDark ? '#334155' : '#fff', color: isDark ? '#fff' : '#111827' }}>Office</option>
                            </select>
                        </div>

                        {/* Account */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#d1d5db' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <Wallet size={14} /> Account
                            </label>
                            <select
                                name="account"
                                value={formData.account}
                                onChange={handleChange}
                                style={{
                                    width: '100%',
                                    padding: '10px 12px',
                                    fontSize: '14px',
                                    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #d1d5db',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                    backgroundColor: isDark ? '#334155' : '#fff',
                                    color: isDark ? '#fff' : '#111827',
                                }}
                            >
                                <option value="Cash" style={{ backgroundColor: isDark ? '#334155' : '#fff', color: isDark ? '#fff' : '#111827' }}>Cash</option>
                                <option value="Bank" style={{ backgroundColor: isDark ? '#334155' : '#fff', color: isDark ? '#fff' : '#111827' }}>Bank</option>
                                <option value="Wallet" style={{ backgroundColor: isDark ? '#334155' : '#fff', color: isDark ? '#fff' : '#111827' }}>Wallet</option>
                            </select>
                        </div>

                        {/* Date */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#d1d5db' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <Calendar size={14} /> Date
                            </label>
                            <input
                                type="date"
                                name="transactionDate"
                                value={formData.transactionDate}
                                onChange={handleChange}
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px 12px',
                                    fontSize: '14px',
                                    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #d1d5db',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#fff',
                                    color: isDark ? '#fff' : '#111827',
                                    colorScheme: isDark ? 'dark' : 'light',
                                }}
                            />
                        </div>

                        {/* Time */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#d1d5db' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <Calendar size={14} /> Time
                            </label>
                            <input
                                type="time"
                                name="transactionTime"
                                value={formData.transactionTime}
                                onChange={handleChange}
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px 12px',
                                    fontSize: '14px',
                                    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #d1d5db',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#fff',
                                    color: isDark ? '#fff' : '#111827',
                                    colorScheme: isDark ? 'dark' : 'light',
                                }}
                            />
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading || !formData.category || !formData.amount}
                            style={{
                                width: '100%',
                                padding: '14px',
                                fontSize: '15px',
                                fontWeight: '600',
                                color: '#fff',
                                background: (isLoading || !formData.category || !formData.amount)
                                    ? '#d1d5db'
                                    : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                                border: 'none',
                                borderRadius: '12px',
                                cursor: (isLoading || !formData.category || !formData.amount) ? 'not-allowed' : 'pointer',
                                opacity: (isLoading || !formData.category || !formData.amount) ? 0.6 : 1,
                            }}
                        >
                            {isLoading ? 'Adding...' : 'Add Transaction'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
