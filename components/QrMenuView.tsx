
import React, { useMemo } from 'react';
import type { QrMenuViewProps } from '../types';

export const QrMenuView: React.FC<QrMenuViewProps> = ({ settings, menuItems, table }) => {

  const groupedMenu = useMemo(() => {
    if (!menuItems) return {};
    return menuItems.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    }, {} as Record<string, typeof menuItems>);
  }, [menuItems]);

  const categories = Object.keys(groupedMenu);

  const themeClasses = {
    sky: 'from-sky-500 to-sky-700',
    indigo: 'from-indigo-500 to-indigo-700',
    teal: 'from-teal-500 to-teal-700',
    rose: 'from-rose-500 to-rose-700',
  };
  const themeGradient = themeClasses[settings.theme.primaryColor] || themeClasses.sky;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
      <header className={`p-6 bg-gradient-to-br ${themeGradient} text-white shadow-lg`}>
        <h1 className="text-4xl font-extrabold tracking-tight">{settings.general.cafeName}</h1>
        {table && <p className="text-lg text-white/90 mt-1">Serving Table: <span className="font-bold">{table.name}</span></p>}
      </header>
      
      <main className="p-4 sm:p-6">
        {categories.length > 0 ? categories.map(category => (
          <section key={category} className="mb-8">
            <h2 className="text-2xl font-bold text-sky-400 border-b-2 border-slate-700 pb-2 mb-4">{category}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groupedMenu[category].map(item => (
                <div key={item.id} className="bg-slate-800 rounded-lg flex items-center space-x-4 p-3 border border-slate-700">
                  <img src={item.photo} alt={item.name} className="w-20 h-20 rounded-md object-cover flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-bold text-white text-lg">{item.name}</h3>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-300 text-lg">{settings.general.currencySymbol}{item.price.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )) : (
          <div className="text-center py-20">
             <p className="text-slate-500">The menu is currently not available.</p>
          </div>
        )}
      </main>

       <footer className="text-center p-6 text-slate-500 text-sm">
            <p>&copy; {new Date().getFullYear()} {settings.general.cafeName}. All rights reserved.</p>
        </footer>
    </div>
  );
};
