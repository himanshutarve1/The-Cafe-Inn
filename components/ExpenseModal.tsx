
import React, { useState, useEffect } from 'react';
import type { Expense, ExpenseModalProps } from '../types';
import { CloseIcon } from './icons';

const getISODate = (date: Date) => date.toISOString().split('T')[0];

export const ExpenseModal: React.FC<ExpenseModalProps> = ({ isOpen, onClose, onSave, expenseToEdit, currencySymbol }) => {
  const getInitialState = (): Omit<Expense, 'id'> => ({
    date: getISODate(new Date()),
    category: '',
    description: '',
    amount: 0,
  });

  const [expenseData, setExpenseData] = useState(getInitialState());

  useEffect(() => {
    if (expenseToEdit) {
      setExpenseData({...expenseToEdit, date: getISODate(new Date(expenseToEdit.date))});
    } else {
      setExpenseData(getInitialState());
    }
  }, [expenseToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setExpenseData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseData.category.trim() || !expenseData.description.trim() || expenseData.amount <= 0) {
        alert("Please fill out all fields with a valid amount.");
        return;
    }
    onSave({ ...expenseData, id: expenseToEdit?.id || '' });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden border border-slate-700">
        <header className="p-4 flex justify-between items-center border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">{expenseToEdit ? 'Edit Expense' : 'Add New Expense'}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-6 h-6 text-slate-400"/></button>
        </header>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-slate-400 mb-1">Date</label>
              <input type="date" id="date" name="date" value={expenseData.date} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-400 mb-1">Category</label>
              <input type="text" id="category" name="category" value={expenseData.category} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" placeholder="e.g., Supplies, Rent" />
            </div>
          </div>
          <div>
              <label htmlFor="amount" className="block text-sm font-medium text-slate-400 mb-1">Amount ({currencySymbol})</label>
              <input type="number" id="amount" name="amount" value={expenseData.amount} onChange={handleChange} min="0.01" step="0.01" required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
            </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-400 mb-1">Description</label>
            <textarea id="description" name="description" value={expenseData.description} onChange={handleChange} rows={3} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
          </div>
          <div className="pt-4 flex justify-end space-x-3">
             <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition">Cancel</button>
             <button type="submit" className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition">Save Expense</button>
          </div>
        </form>
      </div>
    </div>
  );
};