import React, { useState, useMemo } from 'react';
import type { OrderModalProps, MenuItem, OrderItem } from '../types';
import { CloseIcon } from './icons';

const MenuItemCard: React.FC<{ item: MenuItem; onAdd: () => void; currencySymbol: string; }> = ({ item, onAdd, currencySymbol }) => (
    <div className="bg-slate-700 rounded-lg p-3 flex items-center space-x-4">
        <img src={item.photo} alt={item.name} className="w-16 h-16 rounded-md object-cover"/>
        <div className="flex-1">
            <p className="font-bold text-white">{item.name}</p>
            <p className="text-sm text-slate-400">{currencySymbol}{item.price.toFixed(2)}</p>
        </div>
        <button onClick={onAdd} className="bg-sky-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-xl hover:bg-sky-600 transition">+</button>
    </div>
);


export const OrderModal: React.FC<OrderModalProps> = ({ table, onClose, onPlaceOrder, onShowBill, settings, menuItems }) => {
  const [order, setOrder] = useState<OrderItem[]>(table.order || []);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const currencySymbol = settings.general.currencySymbol;

  const handleAddItem = (item: MenuItem) => {
    setOrder(prevOrder => {
      const existingItem = prevOrder.find(oi => oi.id === item.id);
      if (existingItem) {
        return prevOrder.map(oi => oi.id === item.id ? { ...oi, quantity: oi.quantity + 1 } : oi);
      }
      return [...prevOrder, { ...item, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setOrder(prevOrder => prevOrder.filter(oi => oi.id !== itemId));
    } else {
      setOrder(prevOrder => prevOrder.map(oi => oi.id === itemId ? { ...oi, quantity: newQuantity } : oi));
    }
  };

  const subtotal = useMemo(() => order.reduce((acc, item) => acc + (item.price * item.quantity), 0), [order]);
  
  const categories = ['All', ...new Set(menuItems.map(item => item.category))];

  const filteredMenuItems = useMemo(() => {
      if (selectedCategory === 'All') return menuItems;
      return menuItems.filter(item => item.category === selectedCategory);
  }, [selectedCategory, menuItems]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="bg-slate-800 w-full h-full sm:rounded-2xl sm:h-[90vh] sm:max-w-4xl shadow-2xl flex flex-col overflow-hidden border border-slate-700">
        <header className="p-4 flex justify-between items-center border-b border-slate-700 flex-shrink-0">
          <h2 className="text-2xl font-bold text-white">Order for Table {table.name}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-6 h-6 text-slate-400"/></button>
        </header>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Menu Items */}
          <div className="w-full md:w-3/5 p-4 flex flex-col overflow-hidden">
             <div className="flex-shrink-0 mb-4">
              <div className="flex space-x-2 overflow-x-auto pb-2 -mx-4 px-4">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                      selectedCategory === category
                        ? 'bg-sky-500 text-white shadow'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto -mx-4 px-4">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {filteredMenuItems.map(item => (
                        <MenuItemCard key={item.id} item={item} onAdd={() => handleAddItem(item)} currencySymbol={currencySymbol} />
                    ))}
                </div>
                {filteredMenuItems.length === 0 && (
                    <div className="text-center text-slate-500 pt-16">
                        <p>No items in this category.</p>
                    </div>
                )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full md:w-2/5 bg-slate-800/50 border-t md:border-t-0 md:border-l border-slate-700 p-4 flex flex-col">
            <h3 className="text-xl font-semibold text-white mb-4">Current Order</h3>
            <div className="flex-1 overflow-y-auto space-y-3">
              {order.length > 0 ? order.map(item => (
                <div key={item.id} className="flex items-center text-white">
                  <div className="flex-1">
                    <p>{item.name}</p>
                    <p className="text-sm text-slate-400">{currencySymbol}{item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} className="bg-slate-600 rounded-md w-6 h-6">-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} className="bg-slate-600 rounded-md w-6 h-6">+</button>
                  </div>
                </div>
              )) : <p className="text-slate-500 text-center mt-10">No items added yet.</p>}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-700">
              <div className="flex justify-between text-lg font-bold text-white mb-4">
                <span>Subtotal</span>
                <span>{currencySymbol}{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex space-x-2">
                <button onClick={() => onPlaceOrder(order)} disabled={order.length === 0} className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition">Place Order</button>
                <button onClick={() => onShowBill(order)} disabled={order.length === 0} className="flex-1 py-3 bg-sky-500 text-white font-bold rounded-lg hover:bg-sky-600 disabled:bg-slate-600 disabled:cursor-not-allowed transition">Generate Bill</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};