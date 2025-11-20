import React, { useState, useEffect, useMemo } from 'react';
import type { MenuItem, MenuItemModalProps } from '../types';
import { CloseIcon } from './icons';

export const MenuItemModal: React.FC<MenuItemModalProps> = ({ isOpen, onClose, onSave, itemToEdit, currencySymbol, menuItems }) => {
  const getInitialState = (): Omit<MenuItem, 'id'> => ({
    name: '',
    category: '',
    price: 0,
    stock: 0,
    photo: `https://picsum.photos/seed/${Date.now()}/200/200`,
  });

  const [itemData, setItemData] = useState(getInitialState());
  
  // Definitive Fix: Use a more robust state management strategy for category suggestions.
  // This separates the initial categories from any new ones added during this session.
  const [initialCategories, setInitialCategories] = useState<string[]>([]);
  const [newCategories, setNewCategories] = useState<string[]>([]);

  // When the modal opens, initialize its state and the suggestion lists.
  useEffect(() => {
    if (isOpen) {
      if (itemToEdit) {
        setItemData(itemToEdit);
      } else {
        setItemData(getInitialState());
      }
      // Set the initial list from the main `menuItems` prop.
      setInitialCategories([...new Set(menuItems.map(item => item.category))]);
      // Clear any new categories from a previous session within the modal.
      setNewCategories([]);
    }
  }, [itemToEdit, isOpen, menuItems]);

  // Combine the initial and newly added categories for the datalist.
  const allCategorySuggestions = useMemo(() => {
    const combined = new Set([...initialCategories, ...newCategories]);
    return Array.from(combined);
  }, [initialCategories, newCategories]);

  if (!isOpen) return null;
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setItemData(prev => ({ ...prev, [name]: name === 'price' || name === 'stock' ? parseFloat(value) || 0 : value }));
  };

  // Definitive Fix: This handler now reliably updates both the item data and the new suggestions list.
  const handleAddNewCategory = () => {
    const newCategory = window.prompt("Enter a new category name:");
    if (newCategory && newCategory.trim() !== "") {
      const trimmedCategory = newCategory.trim();
      
      // 1. Set the new category for the current item being edited.
      setItemData(prev => ({ ...prev, category: trimmedCategory }));
      
      // 2. Add the new category to our "new" suggestions state if it's not already in any list.
      // This immediately and reliably updates the <datalist> for instant user feedback.
      if (!allCategorySuggestions.includes(trimmedCategory)) {
        setNewCategories(prev => [...prev, trimmedCategory]);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemData.name.trim() || !itemData.category.trim() || itemData.price <= 0) {
        alert("Please provide a valid name, category, and a price greater than zero.");
        return;
    }
    onSave({ ...itemData, id: itemToEdit?.id || 0 }); // Pass with existing ID or placeholder 0 for new item
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden border border-slate-700">
        <header className="p-4 flex justify-between items-center border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">{itemToEdit ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-6 h-6 text-slate-400"/></button>
        </header>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-400 mb-1">Item Name</label>
            <input type="text" id="name" name="name" value={itemData.name} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-400 mb-1">Category</label>
            <div className="flex items-center space-x-2">
                <input 
                  type="text" 
                  id="category" 
                  name="category" 
                  value={itemData.category} 
                  onChange={handleChange} 
                  required 
                  className="flex-grow w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500"
                  list="category-suggestions"
                />
                <datalist id="category-suggestions">
                  {allCategorySuggestions.map(cat => <option key={cat} value={cat} />)}
                </datalist>
                <button 
                  type="button" 
                  onClick={handleAddNewCategory}
                  className="px-3 py-2 bg-sky-600 text-white font-semibold rounded-lg text-sm hover:bg-sky-700 transition flex-shrink-0"
                >
                  + New
                </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-slate-400 mb-1">Price ({currencySymbol})</label>
              <input type="number" id="price" name="price" value={itemData.price} onChange={handleChange} min="0" step="0.01" required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
            </div>
            <div>
              <label htmlFor="stock" className="block text-sm font-medium text-slate-400 mb-1">Stock</label>
              <input type="number" id="stock" name="stock" value={itemData.stock} onChange={handleChange} min="0" className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
            </div>
          </div>
           <div>
            <label htmlFor="photo" className="block text-sm font-medium text-slate-400 mb-1">Photo URL</label>
            <input type="text" id="photo" name="photo" value={itemData.photo} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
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