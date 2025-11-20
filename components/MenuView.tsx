import React from 'react';
import type { MenuItem, MenuViewProps } from '../types';

const MenuItemCard: React.FC<{ 
  item: MenuItem; 
  currencySymbol: string;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ item, currencySymbol, onEdit, onDelete }) => (
  <div className="bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 hover:border-sky-500 transition-all duration-300 flex flex-col">
    <img className="w-full h-40 object-cover" src={item.photo} alt={item.name} />
    <div className="p-4 flex-grow flex flex-col">
      <h3 className="text-lg font-bold text-white">{item.name}</h3>
      <p className="text-sm text-sky-400">{item.category}</p>
      <div className="mt-4 flex justify-between items-center">
        <p className="text-xl font-semibold text-white">{currencySymbol}{item.price.toFixed(2)}</p>
        <p className="text-sm text-slate-400">Stock: {item.stock}</p>
      </div>
      <div className="mt-auto pt-4 flex justify-end space-x-3">
         <button onClick={onEdit} className="text-sm font-semibold text-sky-400 hover:text-sky-300 transition px-3 py-1 rounded-md hover:bg-slate-700">EDIT</button>
         <button onClick={onDelete} className="text-sm font-semibold text-red-400 hover:text-red-300 transition px-3 py-1 rounded-md hover:bg-slate-700">DELETE</button>
      </div>
    </div>
  </div>
);


export const MenuView: React.FC<MenuViewProps> = ({ settings, menuItems, onAddItem, onEditItem, onDeleteItem }) => {
  return (
    <div>
      <div className="flex flex-wrap gap-y-4 justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Menu Management</h1>
        <button onClick={onAddItem} className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75 transition-colors">
          + Add New Item
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {menuItems.map((item) => (
          <MenuItemCard 
            key={item.id} 
            item={item} 
            currencySymbol={settings.general.currencySymbol}
            onEdit={() => onEditItem(item)}
            onDelete={() => onDeleteItem(item.id)}
          />
        ))}
      </div>
    </div>
  );
};