import React, { useState, useEffect } from 'react';
import type { InventoryItem, InventoryModalProps } from '../types';
import { CloseIcon } from './icons';

export const InventoryModal: React.FC<InventoryModalProps> = ({ isOpen, onClose, onSave, itemToEdit }) => {
  const getInitialState = (): Omit<InventoryItem, 'id'> => ({
    name: '',
    category: 'Other',
    quantity: 0,
    unit: 'unit',
  });

  const [itemData, setItemData] = useState(getInitialState());

  useEffect(() => {
    if (itemToEdit) {
      setItemData(itemToEdit);
    } else {
      setItemData(getInitialState());
    }
  }, [itemToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setItemData(prev => ({ ...prev, [name]: name === 'quantity' ? parseFloat(value) || 0 : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemData.name.trim() || itemData.quantity < 0) {
      alert("Please provide a valid name and quantity.");
      return;
    }
    onSave({ ...itemData, id: itemToEdit?.id || '' });
  };
  
  const categories: InventoryItem['category'][] = ['Beans', 'Milk', 'Syrup', 'Bakery', 'Produce', 'Other'];
  const units: InventoryItem['unit'][] = ['kg', 'g', 'litre', 'unit'];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden border border-slate-700">
        <header className="p-4 flex justify-between items-center border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">{itemToEdit ? 'Edit Inventory Item' : 'Add New Inventory Item'}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-6 h-6 text-slate-400"/></button>
        </header>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-400 mb-1">Item Name</label>
            <input type="text" id="name" name="name" value={itemData.name} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <label htmlFor="category" className="block text-sm font-medium text-slate-400 mb-1">Category</label>
                <select id="category" name="category" value={itemData.category} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500">
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
             </div>
             <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-slate-400 mb-1">Quantity</label>
                <input type="number" id="quantity" name="quantity" value={itemData.quantity} onChange={handleChange} min="0" step="0.01" required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
             </div>
          </div>

          <div>
             <label htmlFor="unit" className="block text-sm font-medium text-slate-400 mb-1">Unit</label>
             <select id="unit" name="unit" value={itemData.unit} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500">
                {units.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          
          <div className="pt-4 flex justify-end space-x-3">
             <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition">Cancel</button>
             <button type="submit" className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition">Save Item</button>
          </div>
        </form>
      </div>
    </div>
  );
};