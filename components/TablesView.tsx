
import React, { useState } from 'react';
import type { Table, TablesViewProps } from '../types';
import { TableStatus } from '../types';
import { QrCodeIcon } from './icons';

const statusClasses = {
  [TableStatus.Available]: 'bg-green-500 hover:bg-green-400 text-green-900',
  [TableStatus.Occupied]: 'bg-red-500 hover:bg-red-400 text-red-900',
  [TableStatus.Reserved]: 'bg-yellow-500 hover:bg-yellow-400 text-yellow-900',
};

const TableCard: React.FC<{ 
    table: Table; 
    onCardClick: () => void;
    onStatusChange: (newStatus: TableStatus) => void;
    onShowQrCode: () => void;
}> = ({ table, onCardClick, onStatusChange, onShowQrCode }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    
    const timeSinceOrder = table.orderTime 
      ? Math.round((new Date().getTime() - new Date(table.orderTime).getTime()) / 60000)
      : 0;

    const handleStatusClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsMenuOpen(!isMenuOpen);
    };
    
    const handleQrClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onShowQrCode();
    };

    const handleStatusChange = (e: React.MouseEvent, newStatus: TableStatus) => {
        e.stopPropagation();
        if (newStatus === TableStatus.Occupied) {
            onCardClick();
        } else {
            onStatusChange(newStatus);
        }
        setIsMenuOpen(false);
    };

    return (
      <div
        onClick={onCardClick}
        className={`p-4 rounded-xl shadow-lg flex flex-col justify-between items-center transition-transform transform hover:scale-105 relative cursor-pointer ${statusClasses[table.status]}`}
      >
        <div className="w-full flex justify-between items-center">
          <span className="font-bold text-2xl">{table.name}</span>
           <button onClick={handleQrClick} className="p-1 rounded-full hover:bg-black/20 transition-colors z-10">
             <QrCodeIcon className="w-5 h-5" />
           </button>
        </div>
        <div className="text-5xl font-extrabold my-4">
          {table.status === TableStatus.Occupied ? '🍽️' : table.status === TableStatus.Reserved ? '🕰️' : '✅'}
        </div>
        <div className="w-full text-center">
            <div className="relative w-full">
                <button onClick={handleStatusClick} className="font-semibold text-lg w-full py-1 rounded-md hover:bg-black/10 transition z-10">
                    {table.status}
                </button>
                {isMenuOpen && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-40 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-20 text-left p-1">
                        {[TableStatus.Available, TableStatus.Occupied, TableStatus.Reserved]
                            .filter(s => s !== table.status)
                            .map(status => (
                            <button 
                                key={status}
                                onClick={(e) => handleStatusChange(e, status)}
                                className="block w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-sky-500 hover:text-white rounded-md"
                            >
                                Mark as {status}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            {table.status === TableStatus.Occupied && table.orderTime && (
               <p className="text-xs">{timeSinceOrder} mins ago</p>
            )}
        </div>
      </div>
    );
};

export const TablesView: React.FC<TablesViewProps> = ({ tables, onTableSelect, onStatusChange, onShowQrCode }) => {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Table Management</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
        {tables.map((table) => (
          <TableCard 
            key={table.id} 
            table={table} 
            onCardClick={() => onTableSelect(table)} 
            onStatusChange={(newStatus) => onStatusChange(table.id, newStatus)}
            onShowQrCode={() => onShowQrCode(table)}
          />
        ))}
      </div>
    </div>
  );
};
