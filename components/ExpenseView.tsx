import React from 'react';
import type { Expense, ExpenseViewProps } from '../types';

const ExpenseRow: React.FC<{ 
  expense: Expense; 
  currencySymbol: string;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ expense, currencySymbol, onEdit, onDelete }) => (
    <tr className="border-t border-slate-700">
        <td className="p-4 text-slate-300">{new Date(expense.date).toLocaleDateString()}</td>
        <td className="p-4 text-slate-300">{expense.category}</td>
        <td className="p-4 text-slate-300">{expense.description}</td>
        <td className="p-4 text-slate-300">{currencySymbol}{expense.amount.toFixed(2)}</td>
        <td className="p-4 space-x-4">
            <button onClick={onEdit} className="text-sky-400 hover:text-sky-300 font-medium">Edit</button>
            <button onClick={onDelete} className="text-red-400 hover:text-red-300 font-medium">Delete</button>
        </td>
    </tr>
);

export const ExpenseView: React.FC<ExpenseViewProps> = ({ expenses, onAddExpense, onEditExpense, onDeleteExpense, currencySymbol }) => {
  const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleExport = () => {
    const headers = ["Date", "Category", "Description", "Amount"];
    const dataToExport = sortedExpenses.map(e => [
      new Date(e.date).toLocaleDateString(),
      e.category,
      e.description,
      e.amount.toFixed(2)
    ]);
    
    let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n";
    
    dataToExport.forEach(rowArray => {
      let row = rowArray.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `expenses_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-y-4 justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Expense Management</h1>
        <div className="flex space-x-2">
          <button onClick={handleExport} className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-75 transition-colors">
            Export to CSV
          </button>
          <button onClick={onAddExpense} className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75 transition-colors">
            + Add New Expense
          </button>
        </div>
      </div>
      <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-700/50">
            <tr>
              <th className="p-4 font-semibold text-white">Date</th>
              <th className="p-4 font-semibold text-white">Category</th>
              <th className="p-4 font-semibold text-white">Description</th>
              <th className="p-4 font-semibold text-white">Amount</th>
              <th className="p-4 font-semibold text-white">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedExpenses.length > 0 ? sortedExpenses.map((expense) => (
              <ExpenseRow 
                key={expense.id} 
                expense={expense} 
                currencySymbol={currencySymbol}
                onEdit={() => onEditExpense(expense)}
                onDelete={() => onDeleteExpense(expense.id)}
              />
            )) : (
                <tr>
                    <td colSpan={5} className="text-center p-8 text-slate-500">No expenses recorded yet.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};