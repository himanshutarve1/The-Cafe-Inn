
import React, { useMemo } from 'react';
import type { CustomerHistoryModalProps } from '../types';
import { CloseIcon } from './icons';

export const CustomerHistoryModal: React.FC<CustomerHistoryModalProps> = ({ 
  isOpen, 
  onClose, 
  customer, 
  salesHistory,
  currencySymbol
}) => {
  
  const customerTransactions = useMemo(() => {
    if (!customer) return [];
    return salesHistory
      .filter(t => t.customerId === customer.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [customer, salesHistory]);

  if (!isOpen || !customer) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden border border-slate-700 max-h-[90vh]">
        <header className="p-4 flex justify-between items-center border-b border-slate-700 bg-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white">Order History</h2>
            <p className="text-sm text-slate-400">{customer.name} ({customer.phone})</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700">
            <CloseIcon className="w-6 h-6 text-slate-400"/>
          </button>
        </header>

        <div className="p-4 overflow-y-auto flex-1">
            {customerTransactions.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                    <p className="text-lg">No order history found for this customer.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {customerTransactions.map((transaction) => (
                        <div key={transaction.id} className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                            <div className="flex justify-between items-start mb-3 border-b border-slate-600 pb-2">
                                <div>
                                    <p className="text-white font-semibold">
                                        {new Date(transaction.date).toLocaleDateString()} 
                                        <span className="text-xs text-slate-400 ml-2">{new Date(transaction.date).toLocaleTimeString()}</span>
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        {transaction.type === 'credit_settlement' ? 'Credit Settlement' : `Table: ${transaction.tableName}`}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className={`font-bold text-lg ${transaction.type === 'credit_settlement' ? 'text-green-400' : 'text-white'}`}>
                                        {currencySymbol}{transaction.total.toFixed(2)}
                                    </p>
                                    <p className="text-xs text-slate-400 capitalize">{transaction.paymentMethod || 'Unknown'}</p>
                                </div>
                            </div>
                            
                            <div className="space-y-1">
                                {transaction.items.map((item, index) => (
                                    <div key={index} className="flex justify-between text-sm text-slate-300">
                                        <span>{item.quantity}x {item.name}</span>
                                        <span>{currencySymbol}{(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                            {transaction.type !== 'credit_settlement' && (
                              <div className="mt-2 pt-2 border-t border-slate-600/50 text-xs text-right text-slate-500">
                                  Transaction ID: {transaction.id}
                              </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>

        <div className="p-4 border-t border-slate-700 bg-slate-800 flex justify-end">
           <button 
             onClick={onClose} 
             className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition"
           >
             Close
           </button>
        </div>
      </div>
    </div>
  );
};
