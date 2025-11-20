
import React, { useState, useMemo } from 'react';
import type { Customer, CustomerViewProps, Transaction } from '../types';
import { CustomerHistoryModal } from './CustomerHistoryModal';

const CustomerCard: React.FC<{
  customer: Customer;
  onEdit: () => void;
  onDelete: () => void;
  onSettleCredit: () => void;
  onViewHistory: () => void;
  currencySymbol: string;
}> = ({ customer, onEdit, onDelete, onSettleCredit, onViewHistory, currencySymbol }) => {
  
  const handleSendOffer = () => {
    try {
      const offerMessage = window.prompt(`Enter the offer message for ${customer.name}:`);
      
      if (offerMessage && offerMessage.trim() !== "") {
        // Simulate API call by logging to the console
        console.log(`Simulating sending offer to ${customer.name} (${customer.phone}): "${offerMessage.trim()}"`);

        const phoneNumber = customer.phone.replace(/\D/g, '');
        
        if (!phoneNumber) {
          alert("This customer does not have a valid phone number on file.");
          return;
        }
        
        const encodedMessage = encodeURIComponent(offerMessage.trim());
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
        
        const link = document.createElement('a');
        link.href = whatsappUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error("Failed to open WhatsApp:", error);
      alert("An unexpected error occurred while trying to open WhatsApp. Please check your browser console for details.");
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 hover:border-sky-500 transition-all duration-300 flex flex-col p-4">
      <div className="flex items-start space-x-4 mb-4">
        <img className="w-20 h-20 rounded-full object-cover" src={customer.photo} alt={customer.name} />
        <div className="flex-1">
          <h3 className="text-lg font-bold text-white">{customer.name}</h3>
          <p className="text-sm text-slate-400">{customer.phone}</p>
          <p className="text-sm text-slate-400 truncate">{customer.email}</p>
          {customer.creditBalance > 0 && (
            <div className="mt-2 text-sm font-bold bg-red-500/20 text-red-300 px-2 py-1 rounded-md inline-block">
                Credit: {currencySymbol}{customer.creditBalance.toFixed(2)}
            </div>
          )}
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-2 text-center my-2">
          <div>
              <p className="text-xs text-slate-400">Visits</p>
              <p className="font-bold text-white text-lg">{customer.totalVisits}</p>
          </div>
          <div>
              <p className="text-xs text-slate-400">Total Spent</p>
              <p className="font-bold text-white text-lg">{currencySymbol}{customer.totalSpent.toLocaleString()}</p>
          </div>
          <div>
              <p className="text-xs text-slate-400">Loyalty Points</p>
              <p className="font-bold text-white text-lg">{customer.loyaltyPoints}</p>
          </div>
      </div>

      <div className="mt-auto pt-4 space-y-2">
         <div className="flex flex-col sm:flex-row gap-2">
              {customer.creditBalance > 0 ? (
                 <button 
                    onClick={onSettleCredit}
                    className="w-full sm:w-auto flex-grow text-center py-2 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition text-sm"
                  >
                    Settle Credit
                  </button>
              ) : (
                <button 
                    onClick={handleSendOffer}
                    className="w-full sm:w-auto flex-grow text-center py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition text-sm"
                >
                    Send Offer
                </button>
              )}
              <button 
                  onClick={onViewHistory}
                  className="w-full sm:w-auto flex-grow text-center py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition text-sm"
              >
                  History
              </button>
         </div>
         <div className="flex space-x-1 w-full">
            <button onClick={onEdit} className="flex-1 px-3 py-2 bg-slate-700 text-sky-400 font-semibold rounded-lg hover:bg-slate-600 transition text-sm">EDIT</button>
            <button onClick={onDelete} className="flex-1 px-3 py-2 bg-slate-700 text-red-400 font-semibold rounded-lg hover:bg-slate-600 transition text-sm">DELETE</button>
         </div>
      </div>
    </div>
  );
};


export const CustomerView: React.FC<CustomerViewProps> = ({ customers, salesHistory, onAddCustomer, onEditCustomer, onDeleteCustomer, onSettleCredit, currencySymbol }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) {
      return customers;
    }
    const lowercasedQuery = searchQuery.toLowerCase().replace(/\s+/g, '');
    return customers.filter(customer =>
      customer.name.toLowerCase().replace(/\s+/g, '').includes(lowercasedQuery) ||
      customer.phone.replace(/\s+/g, '').includes(lowercasedQuery)
    );
  }, [customers, searchQuery]);

  const handleViewHistory = (customer: Customer) => {
    setSelectedCustomer(customer);
    setHistoryModalOpen(true);
  };

  const handleCloseHistoryModal = () => {
    setHistoryModalOpen(false);
    setSelectedCustomer(null);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-y-4 justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Customer Management</h1>
        <div className="flex items-center space-x-2">
          <div className="relative">
             <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <svg className="w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
             </span>
             <input
                type="text"
                placeholder="Search name or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 bg-slate-700 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white focus:ring-2 focus:ring-sky-500 placeholder-slate-400 transition"
                aria-label="Search customers"
              />
          </div>
          <button onClick={onAddCustomer} className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75 transition-colors flex-shrink-0">
            + Add New Customer
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredCustomers.length > 0 ? (
          filteredCustomers.map((customer) => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              onEdit={() => onEditCustomer(customer)}
              onDelete={() => onDeleteCustomer(customer.id)}
              onSettleCredit={() => onSettleCredit(customer)}
              onViewHistory={() => handleViewHistory(customer)}
              currencySymbol={currencySymbol}
            />
          ))
        ) : (
          <div className="col-span-full text-center py-16 text-slate-500">
            <h3 className="text-xl font-semibold">No Customers Found</h3>
            {searchQuery ? (
               <p>Your search for "{searchQuery}" did not match any customers.</p>
            ) : (
               <p>There are no customers yet. Click "+ Add New Customer" to get started.</p>
            )}
          </div>
        )}
      </div>
      
      {historyModalOpen && (
        <CustomerHistoryModal 
          isOpen={historyModalOpen}
          onClose={handleCloseHistoryModal}
          customer={selectedCustomer}
          salesHistory={salesHistory}
          currencySymbol={currencySymbol}
        />
      )}
    </div>
  );
};
