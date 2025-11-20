import React from 'react';
import type { InventoryItem, InventoryViewProps } from '../types';

export const InventoryView: React.FC<InventoryViewProps> = ({ inventoryItems, onAddItem, onEditItem, onDeleteItem }) => {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Inventory Management</h1>
        <button 
          onClick={onAddItem}
          className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75 transition-colors"
        >
          + Add Stock
        </button>
      </div>
      <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-700/50">
              <tr>
                <th className="p-4 font-semibold text-white">Item Name</th>
                <th className="p-4 font-semibold text-white">Category</th>
                <th className="p-4 font-semibold text-white">Quantity</th>
                <th className="p-4 font-semibold text-white">Unit</th>
                <th className="p-4 font-semibold text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventoryItems.length > 0 ? inventoryItems.map((item, index) => (
                <tr key={item.id} className={`border-t border-slate-700 ${index % 2 === 1 ? 'bg-slate-800' : 'bg-slate-800/50'}`}>
                  <td className="p-4 text-slate-300">{item.name}</td>
                  <td className="p-4 text-slate-300">{item.category}</td>
                  <td className="p-4 text-slate-300">{item.quantity}</td>
                  <td className="p-4 text-slate-300">{item.unit}</td>
                  <td className="p-4 space-x-4">
                    <button onClick={() => onEditItem(item)} className="text-sky-400 hover:text-sky-300 font-medium">Edit</button>
                    <button onClick={() => onDeleteItem(item.id)} className="text-red-400 hover:text-red-300 font-medium">Delete</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-slate-500">No inventory items found. Click 'Add Stock' to begin.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};