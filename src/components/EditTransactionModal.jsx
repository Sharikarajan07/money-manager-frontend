'use client';

import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Clock, Wallet, FileText, Calendar, Briefcase, Tag } from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import { useToast } from './Toast';
import { useTheme } from '../context/ThemeContext';

const CATEGORIES = {
    income: ['salary', 'bonus', 'investment', 'other'],
    expense: ['fuel', 'food', 'movie', 'loan', 'medical', 'utilities', 'transport', 'shopping', 'other'],
};

const CATEGORY_EMOJIS = {
    salary: '💰', bonus: '🎁', investment: '📈', other: '📦',
    fuel: '⛽', food: '🍔', movie: '🎬', loan: '🏦',
    medical: '🏥', utilities: '💡', transport: '🚗', shopping: '🛍️'
};

export const EditTransactionModal = ({ transaction, onClose }) => {
    const { isDark } = useTheme();
    const [formData, setFormData] = useState({
        amount: '',
        category: '',
        description: '',
        division: 'Personal',
        account: 'Cash',
        transactionDate: '',
        transactionTime: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(null);
    const { updateTransaction } = useTransactions();
    const { addToast } = useToast();

    useEffect(() => {
        if (transaction) {
            const date = new Date(transaction.transactionDate);
            setFormData({
                amount: transaction.amount.toString(),
                category: transaction.category,
                description: transaction.description,
                division: transaction.division,
                account: transaction.account,
                transactionDate: date.toISOString().split('T')[0],
                transactionTime: date.toTimeString().slice(0, 5),
            });

            const createdTime = new Date(transaction.createdAt);
            const expiryTime = new Date(createdTime.getTime() + 12 * 60 * 60 * 1000);
            const now = new Date();
            const remaining = expiryTime - now;
            if (remaining > 0) {
                setTimeRemaining(Math.floor(remaining / (1000 * 60)));
            }
        }
    }, [transaction]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const dateTime = new Date(`${formData.transactionDate}T${formData.transactionTime}`);

            await updateTransaction(transaction._id, {
                type: transaction.type,
                amount: parseFloat(formData.amount),
                category: formData.category,
                description: formData.description,
                division: formData.division,
                account: formData.account,
                transactionDate: dateTime.toISOString(),
            });

            addToast('Transaction updated successfully!', 'success');
            onClose();
        } catch (error) {
            addToast(error.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const formatTimeRemaining = () => {
        if (timeRemaining === null) return '';
        const hours = Math.floor(timeRemaining / 60);
        const minutes = timeRemaining % 60;
        return hours > 0 ? `${hours}h ${minutes}m left` : `${minutes}m left`;
    };

    const isUrgent = timeRemaining !== null && timeRemaining < 60;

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
                    backgroundColor: isDark ? '#0f172a' : 'white',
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
                {/* Header - Always visible */}
                <div style={{
                    padding: '16px 20px',
                    borderBottom: isDark ? '1px solid #334155' : '1px solid #e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                }}>
                    <div>
                        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: isDark ? '#ffffff' : '#111827', margin: 0 }}>
                            Edit Transaction
                        </h2>
                        {timeRemaining !== null && (
                            <p style={{
                                fontSize: '12px',
                                color: isUrgent ? '#dc2626' : '#d97706',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                marginTop: '4px',
                            }}>
                                <Clock size={12} />
                                {formatTimeRemaining()}
                            </p>
                        )}
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '8px',
                            borderRadius: '12px',
                            border: 'none',
                            background: isDark ? '#334155' : '#f3f4f6',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <X size={20} color={isDark ? '#94a3b8' : '#6b7280'} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div style={{ overflowY: 'auto', flex: 1, padding: '16px 20px' }}>
                    {/* Type Badge */}
                    <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '9999px',
                        fontSize: '13px',
                        fontWeight: '600',
                        backgroundColor: transaction?.type === 'income' ? '#d1fae5' : '#fee2e2',
                        color: transaction?.type === 'income' ? '#047857' : '#dc2626',
                        marginBottom: '16px',
                    }}>
                        {transaction?.type === 'income' ? '📈' : '📉'}
                        {transaction?.type?.charAt(0).toUpperCase() + transaction?.type?.slice(1)}
                    </span>

                    {isUrgent && (
                        <div style={{
                            padding: '10px 12px',
                            backgroundColor: '#fef2f2',
                            border: '1px solid #fecaca',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            color: '#b91c1c',
                            fontSize: '13px',
                            marginBottom: '16px',
                        }}>
                            <AlertCircle size={16} />
                            <span>Editing window closing soon!</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {/* Amount */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#ffffff' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <Wallet size={14} /> Amount
                            </label>
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: isDark ? '#cbd5e1' : '#6b7280', fontSize: '18px', fontWeight: '600' }}>₹</span>
                                <input
                                    type="number"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleChange}
                                    required
                                    step="0.01"
                                    min="0"
                                    style={{
                                        width: '100%',
                                        padding: '12px 12px 12px 32px',
                                        fontSize: '18px',
                                        fontWeight: '700',
                                        color: isDark ? '#ffffff' : '#111827',
                                        border: isDark ? '1px solid #334155' : '1px solid #d1d5db',
                                        borderRadius: '12px',
                                        outline: 'none',
                                        boxSizing: 'border-box',
                                        backgroundColor: isDark ? '#1e293b' : '#fff',
                                    }}
                                />
                            </div>
                        </div>

                        {/* Category */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#ffffff' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <Tag size={14} /> Category
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                                {transaction && CATEGORIES[transaction.type]?.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, category: cat }))}
                                        style={{
                                            padding: '8px 4px',
                                            borderRadius: '10px',
                                            border: formData.category === cat
                                                ? `2px solid ${transaction?.type === 'income' ? '#10b981' : '#ef4444'}`
                                                : isDark ? '1px solid #334155' : '1px solid #d1d5db',
                                            backgroundColor: formData.category === cat
                                                ? (transaction?.type === 'income' ? '#d1fae5' : '#fee2e2')
                                                : isDark ? '#1e293b' : 'white',
                                            cursor: 'pointer',
                                            textAlign: 'center',
                                        }}
                                    >
                                        <span style={{ fontSize: '20px', display: 'block', marginBottom: '4px' }}>{CATEGORY_EMOJIS[cat]}</span>
                                        <span style={{ fontSize: '11px', fontWeight: '600', textTransform: 'capitalize', color: formData.category === cat ? '#111827' : (isDark ? '#ffffff' : '#374151') }}>{cat}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#ffffff' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                <FileText size={14} /> Description
                            </label>
                            <input
                                type="text"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                maxLength="100"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    border: isDark ? '1px solid #334155' : '1px solid #d1d5db',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                    color: isDark ? '#ffffff' : '#111827',
                                    boxSizing: 'border-box',
                                    backgroundColor: isDark ? '#1e293b' : '#fff',
                                }}
                            />
                        </div>

                        {/* Date & Time */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#ffffff' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                    <Calendar size={14} /> Date
                                </label>
                                <input
                                    type="date"
                                    name="transactionDate"
                                    value={formData.transactionDate}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: isDark ? '1px solid #334155' : '1px solid #d1d5db',
                                        borderRadius: '12px',
                                        outline: 'none',
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        color: isDark ? '#ffffff' : '#111827',
                                        boxSizing: 'border-box',
                                        backgroundColor: isDark ? '#1e293b' : '#fff',
                                        colorScheme: isDark ? 'dark' : 'light',
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#ffffff' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                    <Clock size={14} /> Time
                                </label>
                                <input
                                    type="time"
                                    name="transactionTime"
                                    value={formData.transactionTime}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: isDark ? '1px solid #334155' : '1px solid #d1d5db',
                                        borderRadius: '12px',
                                        outline: 'none',
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        color: isDark ? '#ffffff' : '#111827',
                                        boxSizing: 'border-box',
                                        backgroundColor: isDark ? '#1e293b' : '#fff',
                                        colorScheme: isDark ? 'dark' : 'light',
                                    }}
                                />
                            </div>
                        </div>

                        {/* Division & Account */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#ffffff' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                    <Briefcase size={14} /> Division
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <select
                                        name="division"
                                        value={formData.division}
                                        onChange={handleChange}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: isDark ? '1px solid #334155' : '1px solid #d1d5db',
                                            borderRadius: '12px',
                                            outline: 'none',
                                            fontSize: '13px',
                                            fontWeight: '500',
                                            backgroundColor: isDark ? '#1e293b' : '#fff',
                                            color: isDark ? '#ffffff' : '#111827',
                                            boxSizing: 'border-box',
                                            appearance: 'none',
                                        }}
                                    >
                                        <option value="Personal" style={{ backgroundColor: isDark ? '#1e293b' : '#fff', color: isDark ? '#ffffff' : '#111827' }}>🏠 Personal</option>
                                        <option value="Office" style={{ backgroundColor: isDark ? '#1e293b' : '#fff', color: isDark ? '#ffffff' : '#111827' }}>🏢 Office</option>
                                    </select>
                                    <div style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontSize: '10px', color: isDark ? '#cbd5e1' : '#6b7280' }}>▼</div>
                                </div>
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600', color: isDark ? '#ffffff' : '#374151', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                    <Wallet size={14} /> Account
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <select
                                        name="account"
                                        value={formData.account}
                                        onChange={handleChange}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: isDark ? '1px solid #334155' : '1px solid #d1d5db',
                                            borderRadius: '12px',
                                            outline: 'none',
                                            fontSize: '13px',
                                            fontWeight: '500',
                                            backgroundColor: isDark ? '#1e293b' : '#fff',
                                            color: isDark ? '#ffffff' : '#111827',
                                            boxSizing: 'border-box',
                                            appearance: 'none',
                                        }}
                                    >
                                        <option value="Cash" style={{ backgroundColor: isDark ? '#1e293b' : '#fff', color: isDark ? '#ffffff' : '#111827' }}>💵 Cash</option>
                                        <option value="Bank" style={{ backgroundColor: isDark ? '#1e293b' : '#fff', color: isDark ? '#ffffff' : '#111827' }}>🏦 Bank</option>
                                        <option value="Wallet" style={{ backgroundColor: isDark ? '#1e293b' : '#fff', color: isDark ? '#ffffff' : '#111827' }}>💳 Wallet</option>
                                    </select>
                                    <div style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontSize: '10px', color: isDark ? '#cbd5e1' : '#6b7280' }}>▼</div>
                                </div>
                            </div>
                        </div>

                        {/* Buttons */}
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                type="button"
                                onClick={onClose}
                                style={{
                                    flex: 1,
                                    padding: '14px',
                                    backgroundColor: isDark ? '#1e293b' : '#f3f4f6',
                                    color: isDark ? '#ffffff' : '#4b5563',
                                    fontWeight: '600',
                                    borderRadius: '12px',
                                    border: isDark ? '1px solid #334155' : '1px solid #e5e7eb',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                style={{
                                    flex: 1,
                                    padding: '14px',
                                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                    color: 'white',
                                    fontWeight: '600',
                                    borderRadius: '12px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    opacity: isLoading ? 0.7 : 1,
                                    boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.3)',
                                }}
                            >
                                {isLoading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditTransactionModal;
