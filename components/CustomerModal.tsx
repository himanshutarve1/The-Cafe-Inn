
import React, { useState, useEffect } from 'react';
import type { Customer, CustomerModalProps } from '../types';
import { CloseIcon } from './icons';

export const CustomerModal: React.FC<CustomerModalProps> = ({ isOpen, onClose, onSave, customerToEdit, currencySymbol }) => {
  const getInitialState = (): Omit<Customer, 'id'> => ({
    name: '',
    phone: '',
    email: '',
    totalVisits: 0,
    totalSpent: 0,
    loyaltyPoints: 0,
    photo: `https://picsum.photos/seed/customer${Date.now()}/200/200`,
    // Fix: Initialize creditBalance to satisfy the 'Omit<Customer, "id">' type.
    creditBalance: 0,
  });

  const [customerData, setCustomerData] = useState(getInitialState());

  useEffect(() => {
    if (customerToEdit) {
      setCustomerData(customerToEdit);
    } else {
      setCustomerData(getInitialState());
    }
  }, [customerToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setCustomerData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerData.name.trim() || !customerData.phone.trim()) {
        alert("Please provide a valid name and phone number.");
        return;
    }
    onSave({ ...customerData, id: customerToEdit?.id || 0 });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden border border-slate-700">
        <header className="p-4 flex justify-between items-center border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">{customerToEdit ? 'Edit Customer' : 'Add New Customer'}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-6 h-6 text-slate-400"/></button>
        </header>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-400 mb-1">Full Name</label>
            <input type="text" id="name" name="name" value={customerData.name} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-400 mb-1">Phone Number</label>
              <input type="tel" id="phone" name="phone" value={customerData.phone} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-400 mb-1">Email Address</label>
              <input type="email" id="email" name="email" value={customerData.email} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="totalVisits" className="block text-sm font-medium text-slate-400 mb-1">Total Visits</label>
              <input type="number" id="totalVisits" name="totalVisits" value={customerData.totalVisits} onChange={handleChange} min="0" className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
            </div>
             <div>
                <label htmlFor="totalSpent" className="block text-sm font-medium text-slate-400 mb-1">Total Spent ({currencySymbol})</label>
                <input type="number" id="totalSpent" name="totalSpent" value={customerData.totalSpent} onChange={handleChange} min="0" className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
             </div>
             <div>
                <label htmlFor="loyaltyPoints" className="block text-sm font-medium text-slate-400 mb-1">Loyalty Points</label>
                <input type="number" id="loyaltyPoints" name="loyaltyPoints" value={customerData.loyaltyPoints} onChange={handleChange} min="0" className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
             </div>
          </div>
          <div>
            <label htmlFor="photo" className="block text-sm font-medium text-slate-400 mb-1">Photo URL</label>
            <input type="text" id="photo" name="photo" value={customerData.photo} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
          </div>
          <div className="pt-4 flex justify-end space-x-3">
             <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition">Cancel</button>
             <button type="submit" className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition">Save Customer</button>
          </div>
        </form>
      </div>
    </div>
  );
};