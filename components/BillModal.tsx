import React, { useState, useEffect, useMemo } from 'react';
import type { BillModalProps, Customer } from '../types';
import { CloseIcon } from './icons';

export const BillModal: React.FC<BillModalProps> = ({ 
    table, 
    onPaymentSuccess,
    onCloseModal,
    onConfirmBillSent,
    salesHistory,
    settings, 
    customers, 
    onAddNewCustomer, 
    newlyAddedCustomerId, 
    onAutoSelectComplete 
}) => {
  const { general, billing, features } = settings;
  const order = table.order || [];
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | undefined>(undefined);
  const [isPaid, setIsPaid] = useState(false);
  const [activeTransactionId, setActiveTransactionId] = useState<string | null>(null);
  const [whatsAppOpened, setWhatsAppOpened] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Split payment state
  const [isSplitting, setIsSplitting] = useState(false);
  const [splitWays, setSplitWays] = useState(2);
  const [paidSplits, setPaidSplits] = useState<boolean[]>([]);
  
  // Payment method state
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('cash');

  useEffect(() => {
    if (newlyAddedCustomerId) {
        setSelectedCustomerId(newlyAddedCustomerId);
        onAutoSelectComplete();
    }
  }, [newlyAddedCustomerId, onAutoSelectComplete]);

  // The value displayed in the customer search input
  const customerInputValue = useMemo(() => {
    const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
    // If a customer is selected, their name is the value. Otherwise, it's whatever the user is typing.
    return selectedCustomer ? selectedCustomer.name : searchQuery;
  }, [selectedCustomerId, searchQuery, customers]);

  // Filter customers for autocomplete suggestions based on the search query
  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) {
        return [];
    }
    const lowercasedQuery = searchQuery.toLowerCase().replace(/\s+/g, '');
    return customers.filter(customer =>
      (customer.name.toLowerCase().replace(/\s+/g, '').includes(lowercasedQuery) ||
      customer.phone.replace(/\s+/g, '').includes(lowercasedQuery))
    );
  }, [customers, searchQuery]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    // As user types, clear any existing selection to start a new search
    if (selectedCustomerId) {
        setSelectedCustomerId(undefined);
    }
  };

  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomerId(customer.id);
    setSearchQuery(''); // Clear search query, let customerInputValue take over display
    setShowSuggestions(false);
  };
  
  const handleClearCustomer = () => {
    setSelectedCustomerId(undefined);
    setSearchQuery('');
    setShowSuggestions(false);
  };


  const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  const enabledTaxes = billing.taxes.filter(t => t.enabled);
  const totalTaxAmount = enabledTaxes.reduce((acc, tax) => acc + (subtotal * tax.rate), 0);

  const serviceCharge = subtotal * billing.serviceCharge;
  const total = subtotal + totalTaxAmount + serviceCharge;

  // Split payment calculations
  const splitAmount = useMemo(() => {
    if (isSplitting && splitWays > 0) {
      return total / splitWays;
    }
    return 0;
  }, [total, isSplitting, splitWays]);

  useEffect(() => {
    if (isSplitting) {
      setPaidSplits(Array(splitWays > 0 ? splitWays : 0).fill(false));
    }
  }, [splitWays, isSplitting]);
  
  const handleSplitWaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const ways = parseInt(e.target.value, 10);
    if (ways > 0 && ways <= 20) { // Limit splits to a reasonable number
      setSplitWays(ways);
    } else if (e.target.value === '') {
      setSplitWays(0);
    }
  };

  const handleMarkSplitAsPaid = (index: number) => {
    setPaidSplits(prev => {
      const newPaidSplits = [...prev];
      newPaidSplits[index] = true;
      return newPaidSplits;
    });
  };

  const allSplitsPaid = useMemo(() => {
    if (!isSplitting) return true; // Not relevant if not splitting
    if (paidSplits.length === 0 || splitWays === 0) return false;
    return paidSplits.every(p => p === true);
  }, [isSplitting, paidSplits, splitWays]);

  const paymentMethods = [
    { key: 'cash', label: 'Cash', enabled: features.paymentMethods.cash },
    { key: 'card', label: 'Card', enabled: features.paymentMethods.card },
    { key: 'upi', label: 'UPI', enabled: features.paymentMethods.upi },
    { key: 'paytm', label: 'Paytm', enabled: features.paymentMethods.paytm },
  ].filter(pm => pm.enabled);
  
  const handlePayment = async (methodOverride?: string) => {
      try {
        const paymentMethod = isSplitting ? 'split' : (methodOverride || selectedPaymentMethod);
        if (paymentMethod === 'credit' && !selectedCustomerId) {
            alert("Please select a customer to move the bill to credit.");
            return;
        }
        const txId = await onPaymentSuccess(table, paymentMethod, selectedCustomerId);
        setActiveTransactionId(txId);
        setIsPaid(true);
      } catch (error) {
        console.error("Payment failed", error);
        alert(`Could not process payment. ${error instanceof Error ? error.message : "Please try again."}`);
      }
  };

  const generateBillText = () => {
    let bill = `*${general.cafeName}*\n\n`;
    bill += `Thank you for your order!\n`;
    bill += `*Bill for Table ${table.name}*\n`;
    bill += `----------------------------------------\n`;
    order.forEach(item => {
        bill += `${item.name} (x${item.quantity}) - ${general.currencySymbol}${(item.price * item.quantity).toFixed(2)}\n`;
    });
    bill += `----------------------------------------\n`;
    bill += `Subtotal: ${general.currencySymbol}${subtotal.toFixed(2)}\n`;
    enabledTaxes.forEach(tax => {
        bill += `${tax.name} (${(tax.rate * 100).toFixed(0)}%): ${general.currencySymbol}${(subtotal * tax.rate).toFixed(2)}\n`;
    });
    if (billing.serviceCharge > 0) {
        bill += `Service Charge: ${general.currencySymbol}${serviceCharge.toFixed(2)}\n`;
    }
    bill += `*Total Amount: ${general.currencySymbol}${total.toFixed(2)}*\n\n`;
    if (billing.footerText) {
        bill += `${billing.footerText}\n`;
    }
    return bill;
  };

  const handleSendWhatsapp = () => {
    const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
    if (!selectedCustomer || !selectedCustomer.phone) {
        alert("This customer does not have a phone number on file.");
        return;
    }
    const billText = generateBillText();
    const phoneNumber = selectedCustomer.phone.replace(/\D/g, '');
    const encodedMessage = encodeURIComponent(billText);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
    setWhatsAppOpened(true);
  };

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
  const activeTransaction = salesHistory.find(t => t.id === activeTransactionId);
  const isConfirmed = activeTransaction?.digitalBillSent === true;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden border border-slate-700 max-h-[90vh]">
        <header className="p-4 flex justify-between items-center border-b border-slate-700 flex-shrink-0">
          <h2 className="text-xl font-bold text-white">{isPaid ? 'Payment Successful' : `Bill for Table ${table.name}`}</h2>
          <button onClick={onCloseModal} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-6 h-6 text-slate-400"/></button>
        </header>

        {isPaid ? (
            <div className="p-6 text-center">
                <div className="w-16 h-16 bg-green-500/20 text-green-300 rounded-full mx-auto flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h3 className="text-2xl font-bold text-white">Transaction Complete</h3>
                <p className="text-slate-400 mt-2">The table is now available for the next customer.</p>
                <div className="mt-8 space-y-3">
                    {selectedCustomer && selectedCustomer.phone && (
                      <>
                        {!whatsAppOpened ? (
                            <button 
                                onClick={handleSendWhatsapp}
                                className="w-full py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition flex items-center justify-center space-x-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                                </svg>
                                <span>Send Bill via WhatsApp</span>
                            </button>
                        ) : isConfirmed ? (
                            <button 
                                disabled
                                className="w-full py-3 bg-green-800 text-green-400 font-bold rounded-lg transition flex items-center justify-center space-x-2 cursor-not-allowed"
                            >
                                ✓ Confirmed
                            </button>
                        ) : (
                            <button 
                                onClick={() => activeTransactionId && onConfirmBillSent(activeTransactionId)}
                                className="w-full py-3 bg-sky-500 text-white font-bold rounded-lg hover:bg-sky-600 transition"
                            >
                                Confirm Bill Sent
                            </button>
                        )}
                      </>
                    )}
                    <button 
                        onClick={onCloseModal}
                        className="w-full py-3 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition"
                    >
                        Close
                    </button>
                </div>
            </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-y-auto">
            <div className="p-6 bg-slate-900 m-4 rounded-lg flex-shrink-0">
                {billing.headerText && (
                    <p className="text-center font-mono text-xs mb-2 text-slate-400">{billing.headerText}</p>
                )}
                <h3 className="text-center font-mono text-2xl mb-4 text-white">{general.cafeName}</h3>
                <div className="space-y-2 font-mono text-sm text-slate-300">
                    {order.map(item => (
                        <div key={item.id} className="flex justify-between">
                            <span>{item.name} x{item.quantity}</span>
                            <span>{general.currencySymbol}{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    ))}
                </div>
                <hr className="my-4 border-slate-600 border-dashed" />
                <div className="space-y-2 font-mono text-sm text-slate-200">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{general.currencySymbol}{subtotal.toFixed(2)}</span>
                    </div>
                    {enabledTaxes.map(tax => (
                      <div key={tax.id} className="flex justify-between">
                          <span>{tax.name} ({(tax.rate * 100).toFixed(0)}%)</span>
                          <span>{general.currencySymbol}{(subtotal * tax.rate).toFixed(2)}</span>
                      </div>
                    ))}
                    {billing.serviceCharge > 0 && (
                       <div className="flex justify-between">
                          <span>Service Charge ({(billing.serviceCharge * 100).toFixed(0)}%)</span>
                          <span>{general.currencySymbol}{serviceCharge.toFixed(2)}</span>
                      </div>
                    )}
                     <div className="flex justify-between font-bold text-lg text-white pt-2">
                        <span>Total</span>
                        <span>{general.currencySymbol}{total.toFixed(2)}</span>
                    </div>
                </div>
                
                {billing.footerText && (
                    <>
                        <hr className="my-4 border-slate-600 border-dashed" />
                        <p className="text-center font-mono text-xs text-slate-400">{billing.footerText}</p>
                    </>
                )}
            </div>
            
            <div className="px-4 pb-4 mt-auto">
                <div className="mb-4">
                    <label htmlFor="customer-search" className="block text-sm font-medium text-slate-400 mb-1">Assign to Customer (Optional)</label>
                    <div className="flex items-center space-x-2">
                        <div className="relative flex-grow">
                             <input 
                              id="customer-search"
                              type="text"
                              value={customerInputValue}
                              onChange={handleSearchChange}
                              onFocus={() => setShowSuggestions(true)}
                              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                              placeholder="Search by name or phone..."
                              autoComplete="off"
                              className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500"
                            />
                            {showSuggestions &&
                              <ul className="absolute z-10 w-full bg-slate-600 border border-slate-500 rounded-md mt-1 max-h-40 overflow-y-auto shadow-lg">
                                <li 
                                  key="walk-in"
                                  onMouseDown={handleClearCustomer}
                                  className="px-3 py-2 text-slate-300 hover:bg-sky-500 hover:text-white cursor-pointer"
                                >
                                  Walk-in / No Customer
                                </li>
                                {filteredCustomers.map(customer => (
                                  <li 
                                    key={customer.id}
                                    onMouseDown={() => handleSelectCustomer(customer)}
                                    className="px-3 py-2 text-white hover:bg-sky-500 cursor-pointer"
                                  >
                                    {customer.name} <span className="text-xs text-slate-400">({customer.phone})</span>
                                  </li>
                                ))}
                              </ul>
                            }
                        </div>
                        <button 
                            type="button" 
                            onClick={onAddNewCustomer}
                            className="px-3 py-2 bg-sky-600 text-white font-semibold rounded-lg text-sm hover:bg-sky-700 transition flex-shrink-0"
                        >
                            + New Customer
                        </button>
                    </div>
                </div>
                
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-lg font-semibold text-white">Payment</h3>
                    <button 
                        onClick={() => setIsSplitting(!isSplitting)}
                        className="px-3 py-1 bg-slate-600 text-sky-300 text-xs font-semibold rounded-md hover:bg-slate-700 transition"
                    >
                        {isSplitting ? 'Pay Full Amount' : 'Split Bill'}
                    </button>
                </div>

                {isSplitting ? (
                    <div className="mb-4 space-y-3">
                        <div className="flex items-center space-x-2">
                            <label htmlFor="split-ways" className="text-sm text-slate-400">Split by:</label>
                            <input
                                type="number"
                                id="split-ways"
                                value={splitWays}
                                onChange={handleSplitWaysChange}
                                className="w-16 bg-slate-700 border border-slate-600 rounded-md px-2 py-1 text-white text-center"
                                min="1"
                                max="20"
                            />
                            <span className="text-sm text-slate-400">ways</span>
                        </div>
                        <div className="space-y-2 max-h-24 overflow-y-auto">
                            {Array.from({ length: splitWays > 0 ? splitWays : 0 }).map((_, index) => (
                                <div key={index} className="flex justify-between items-center bg-slate-700 p-2 rounded-md">
                                    <span className="text-slate-300">Portion {index + 1}</span>
                                    <span className="font-semibold text-white">{general.currencySymbol}{splitAmount.toFixed(2)}</span>
                                    <button
                                        onClick={() => handleMarkSplitAsPaid(index)}
                                        disabled={paidSplits[index]}
                                        className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                                            paidSplits[index] 
                                                ? 'bg-green-800 text-green-400 cursor-not-allowed' 
                                                : 'bg-sky-500 text-white hover:bg-sky-600'
                                        }`}
                                    >
                                        {paidSplits[index] ? '✓ Paid' : 'Mark as Paid'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="mb-4">
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            {paymentMethods.map(pm => (
                               <button 
                                   key={pm.key} 
                                   onClick={() => setSelectedPaymentMethod(pm.key)}
                                   className={`py-2 rounded-lg transition ${selectedPaymentMethod === pm.key ? 'bg-sky-500 text-white font-bold' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                               >
                                   {pm.label}
                               </button>
                            ))}
                        </div>

                        {selectedPaymentMethod === 'upi' && features.paymentMethods.upi && (
                            <div className="text-center bg-slate-700/50 p-4 rounded-lg">
                                <p className="font-mono text-xs text-slate-400 mb-2">Scan to Pay via UPI</p>
                                {billing.upiQrCodeImage ? (
                                    <div className="flex justify-center mb-2">
                                        <img src={billing.upiQrCodeImage} alt="UPI QR Code" className="w-32 h-32 rounded-lg bg-white p-1" />
                                    </div>
                                ) : (
                                    <div className="flex justify-center mb-2">
                                        <div className="w-32 h-32 rounded-lg bg-slate-600 flex items-center justify-center p-2 text-center text-xs text-slate-400">
                                            QR Code not configured. Please add one in Settings.
                                        </div>
                                    </div>
                                )}
                                {billing.upiId && (
                                    <p className="font-mono text-sm font-bold text-white">{billing.upiId}</p>
                                )}
                            </div>
                        )}
                    </div>
                )}
                
                <div className="space-y-3">
                    <button 
                        onClick={() => handlePayment()}
                        disabled={isSplitting && !allSplitsPaid}
                        className="w-full py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition disabled:bg-slate-600 disabled:cursor-not-allowed"
                    >
                        Mark as Paid & Close Table
                    </button>
                     <button 
                        onClick={() => handlePayment('credit')}
                        disabled={!selectedCustomerId}
                        className="w-full py-2 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition disabled:bg-slate-600 disabled:text-slate-400 disabled:cursor-not-allowed"
                    >
                        Move to Credit
                    </button>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
