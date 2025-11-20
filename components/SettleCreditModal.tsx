import React, { useState, useEffect } from 'react';
import type { SettleCreditModalProps } from '../types';
import { CloseIcon } from './icons';

export const SettleCreditModal: React.FC<SettleCreditModalProps> = ({ 
    isOpen, 
    onClose, 
    customer, 
    onSettle, 
    settings 
}) => {
  const [amount, setAmount] = useState(0);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cash');

  useEffect(() => {
    if (customer) {
      setAmount(customer.creditBalance);
    } else {
      setAmount(0);
    }
  }, [customer, isOpen]);

  if (!isOpen || !customer) return null;

  const { features, general } = settings;

  const paymentMethods = [
    { key: 'cash', label: 'Cash', enabled: features.paymentMethods.cash },
    { key: 'card', label: 'Card', enabled: features.paymentMethods.card },
    { key: 'upi', label: 'UPI', enabled: features.paymentMethods.upi },
    { key: 'paytm', label: 'Paytm', enabled: features.paymentMethods.paytm },
  ].filter(pm => pm.enabled);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || amount > customer.creditBalance) {
        alert("Please enter a valid amount to settle.");
        return;
    }
    onSettle(customer, amount, selectedPaymentMethod);
  };
  
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden border border-slate-700">
        <header className="p-4 flex justify-between items-center border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">Settle Credit for {customer.name}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-6 h-6 text-slate-400"/></button>
        </header>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="text-center bg-slate-700/50 p-4 rounded-lg">
                <p className="text-sm text-slate-400">Current Outstanding Balance</p>
                <p className="text-3xl font-bold text-red-400">{general.currencySymbol}{customer.creditBalance.toFixed(2)}</p>
            </div>
            
             <div>
              <label htmlFor="settle-amount" className="block text-sm font-medium text-slate-400 mb-1">Amount to Settle</label>
              <div className="relative">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">{general.currencySymbol}</span>
                 <input 
                    type="number" 
                    id="settle-amount"
                    value={amount}
                    onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                    max={customer.creditBalance}
                    min="0.01"
                    step="0.01"
                    required 
                    className="w-full bg-slate-700 border border-slate-600 rounded-md pl-8 pr-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
              </div>
            </div>

            <div>
                <p className="block text-sm font-medium text-slate-400 mb-2">Payment Method</p>
                <div className="grid grid-cols-2 gap-3">
                    {paymentMethods.map(pm => (
                       <button 
                           type="button"
                           key={pm.key} 
                           onClick={() => setSelectedPaymentMethod(pm.key)}
                           className={`py-2 rounded-lg transition ${selectedPaymentMethod === pm.key ? 'bg-sky-500 text-white font-bold' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                       >
                           {pm.label}
                       </button>
                    ))}
                </div>
            </div>
          
          <div className="pt-4 flex justify-end space-x-3">
             <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition">Cancel</button>
             <button type="submit" className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition">Settle Payment</button>
          </div>
        </form>
      </div>
    </div>
  );
};
