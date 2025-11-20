import React, { useState, useCallback, useMemo } from 'react';
import { generateChefSpecials } from '../services/geminiService';
import type { Table, ChefSpecial, Settings, InventoryItem, Transaction, DashboardViewProps } from '../types';
import { TableStatus } from '../types';

const StatCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
    <div className={`p-6 rounded-2xl shadow-lg ${color}`}>
        <p className="text-sm text-white/80">{title}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
    </div>
);

export const DashboardView: React.FC<DashboardViewProps> = ({ tables, settings, inventoryItems, salesHistory }) => {
  const [specials, setSpecials] = useState<ChefSpecial[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateSpecials = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateChefSpecials(inventoryItems);
      setSpecials(result);
    } catch (err) {
      setError('Failed to generate specials. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [inventoryItems]);

  const todaysSales = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    return salesHistory
        .filter(transaction => {
            const transactionDate = new Date(transaction.date);
            return transactionDate >= todayStart && transactionDate <= todayEnd;
        })
        .reduce((sum, transaction) => sum + transaction.total, 0);
  }, [salesHistory]);


  const occupiedTables = tables.filter(t => t.status === TableStatus.Occupied).length;
  const availableTables = tables.filter(t => t.status === TableStatus.Available).length;

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Occupied Tables" value={occupiedTables} color="bg-gradient-to-br from-red-500 to-red-700" />
          <StatCard title="Available Tables" value={availableTables} color="bg-gradient-to-br from-green-500 to-green-700" />
          <StatCard title="Total Tables" value={tables.length} color="bg-gradient-to-br from-blue-500 to-blue-700" />
          <StatCard 
            title="Today's Sales" 
            value={`${settings.general.currencySymbol}${todaysSales.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} 
            color="bg-gradient-to-br from-purple-500 to-purple-700" 
          />
      </div>

      {settings.features.aiSpecialsEnabled && (
        <div className="bg-slate-800 p-6 rounded-2xl shadow-lg">
          <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-white">Chef's Specials Generator</h2>
              <button
                  onClick={handleGenerateSpecials}
                  disabled={isLoading}
                  className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
              >
                  {isLoading ? 'Generating...' : "✨ Generate with AI"}
              </button>
          </div>
          <p className="text-slate-400 mb-6">Use Gemini AI to suggest daily specials based on your current inventory.</p>

          {error && <p className="text-red-400 text-center mb-4">{error}</p>}

          {isLoading ? (
              <div className="flex justify-center items-center h-40">
                  <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-sky-500"></div>
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {specials.length > 0 ? specials.map((special, index) => (
                      <div key={index} className="bg-slate-700 p-5 rounded-xl border border-slate-600 hover:border-sky-500 transition-colors">
                          <h3 className="text-lg font-bold text-sky-400">{special.name}</h3>
                          <p className="text-slate-300 mt-2 text-sm">{special.description}</p>
                      </div>
                  )) : (
                      <div className="col-span-full text-center text-slate-500 py-10">
                          <p>Click the button to generate today's specials!</p>
                      </div>
                  )}
              </div>
          )}
        </div>
      )}
    </div>
  );
};