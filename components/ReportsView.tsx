import React, { useState, useMemo } from 'react';
import type { Transaction, ReportsViewProps, Customer, Expense } from '../types';

type ReportType = 'salesSummary' | 'menuPerformance' | 'transactionLog' | 'customerList' | 'customerSales' | 'topCustomers' | 'loyaltyReport' | 'expenseReport' | 'paymentMethodSummary' | 'creditReport';

const reportConfig: Record<ReportType, { name: string; category: string; }> = {
    salesSummary: { name: 'Sales Summary', category: 'Sales' },
    menuPerformance: { name: 'Menu Performance', category: 'Sales' },
    transactionLog: { name: 'Transaction Log', category: 'Sales'},
    customerList: { name: 'Customer List', category: 'Customer' },
    customerSales: { name: 'Customer-wise Sales', category: 'Customer' },
    topCustomers: { name: 'Top Customers', category: 'Customer' },
    loyaltyReport: { name: 'Customer Loyalty', category: 'Customer' },
    expenseReport: { name: 'Expense Report', category: 'Financial' },
    paymentMethodSummary: { name: 'Payment Methods', category: 'Financial' },
    creditReport: { name: 'Credit Report', category: 'Financial' },
};
const reportCategories = ['Sales', 'Customer', 'Financial', 'Marketing'];

const getISODate = (date: Date) => date.toISOString().split('T')[0];

const today = new Date();
const weekAgo = new Date(today);
weekAgo.setDate(today.getDate() - 7);
const monthAgo = new Date(today);
monthAgo.setMonth(today.getMonth() - 1);

const StatCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
    <div className="bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700">
        <p className="text-sm text-slate-400">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
    </div>
);


export const ReportsView: React.FC<ReportsViewProps> = ({ salesHistory, customers, expenses, settings }) => {
  const [activeReport, setActiveReport] = useState<ReportType>('salesSummary');
  const [startDate, setStartDate] = useState<string>(getISODate(monthAgo));
  const [endDate, setEndDate] = useState<string>(getISODate(today));
  const { currencySymbol } = settings.general;

  const filteredTransactions = useMemo(() => {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    return salesHistory.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate >= start && transactionDate <= end;
    });
  }, [salesHistory, startDate, endDate]);

  const filteredExpenses = useMemo(() => {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    return expenses.filter(e => {
      const expenseDate = new Date(e.date);
      return expenseDate >= start && expenseDate <= end;
    });
  }, [expenses, startDate, endDate]);
  
  const handleExport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    let dataToExport: (string|number)[][] = [];
    let headers: string[] = [];
    
    switch(activeReport) {
        case 'customerList':
            headers = ["ID", "Name", "Phone", "Email", "Total Visits", "Total Spent", "Loyalty Points", "Credit Balance"];
            dataToExport = customers.map(c => [c.id, c.name, c.phone, c.email, c.totalVisits, c.totalSpent, c.loyaltyPoints, c.creditBalance]);
            break;
        case 'expenseReport':
            headers = ["Date", "Category", "Description", "Amount"];
            dataToExport = filteredExpenses.map(e => [e.date.split('T')[0], e.category, e.description, e.amount]);
            break;
        case 'transactionLog':
             headers = ["Date", "Table", "Customer", "Total", "Payment Method", "Type"];
             dataToExport = filteredTransactions.map(t => [new Date(t.date).toLocaleString(), t.tableName, t.customerName || 'Walk-in', t.total, t.paymentMethod, t.type]);
             break;
        case 'creditReport':
             headers = ["Customer Name", "Phone", "Outstanding Credit"];
             dataToExport = customers.filter(c => c.creditBalance > 0).map(c => [c.name, c.phone, c.creditBalance]);
             break;
        // Add other cases here
    }

    csvContent += headers.join(",") + "\n";
    dataToExport.forEach(row => {
        csvContent += row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${activeReport}_report_${getISODate(new Date())}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderActiveReport = () => {
    switch (activeReport) {
        case 'salesSummary':
            return <SalesSummaryReport transactions={filteredTransactions} currencySymbol={currencySymbol} />;
        case 'menuPerformance':
            return <MenuPerformanceReport transactions={filteredTransactions} currencySymbol={currencySymbol} />;
        case 'transactionLog':
            return <TransactionLogReport transactions={filteredTransactions} currencySymbol={currencySymbol} />;
        case 'customerList':
            return <CustomerListReport customers={customers} currencySymbol={currencySymbol} />;
        case 'customerSales':
            return <CustomerSalesReport transactions={filteredTransactions} currencySymbol={currencySymbol} />;
        case 'topCustomers':
            return <TopCustomersReport transactions={filteredTransactions} currencySymbol={currencySymbol} />;
        case 'loyaltyReport':
            return <CustomerLoyaltyReport customers={customers} />;
        case 'expenseReport':
            return <ExpenseReport expenses={filteredExpenses} currencySymbol={currencySymbol} />;
        case 'paymentMethodSummary':
            return <PaymentMethodSummaryReport transactions={filteredTransactions} currencySymbol={currencySymbol} />;
        case 'creditReport':
            return <CreditReport customers={customers} currencySymbol={currencySymbol} />;
        default:
            return <div className="text-slate-500">Select a report to view.</div>;
    }
  };

  return (
    <div className="h-full flex flex-col">
        <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4 flex-shrink-0">
            <h1 className="text-3xl font-bold text-white">Reports</h1>
             <button onClick={handleExport} className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-75 transition-colors">
                Export to CSV
            </button>
        </div>
        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-4 mb-6 flex-shrink-0">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full sm:w-auto bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500"/>
                    <span className="text-slate-400 hidden sm:block">to</span>
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full sm:w-auto bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500"/>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => { setStartDate(getISODate(today)); setEndDate(getISODate(today)); }} className="px-3 py-1 bg-slate-700 text-sm rounded-md hover:bg-sky-500">Today</button>
                    <button onClick={() => { setStartDate(getISODate(weekAgo)); setEndDate(getISODate(today)); }} className="px-3 py-1 bg-slate-700 text-sm rounded-md hover:bg-sky-500">This Week</button>
                    <button onClick={() => { setStartDate(getISODate(monthAgo)); setEndDate(getISODate(today)); }} className="px-3 py-1 bg-slate-700 text-sm rounded-md hover:bg-sky-500">This Month</button>
                </div>
            </div>
        </div>
        <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
            {/* Mobile Dropdown */}
            <div className="md:hidden flex-shrink-0">
                <select
                    value={activeReport}
                    onChange={(e) => setActiveReport(e.target.value as ReportType)}
                    className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white font-semibold focus:ring-2 focus:ring-sky-500"
                >
                    {reportCategories.map(category => (
                        <optgroup key={category} label={category}>
                            {Object.entries(reportConfig).filter(([, config]) => config.category === category).map(([key, config]) => (
                                <option key={key} value={key}>{config.name}</option>
                            ))}
                        </optgroup>
                    ))}
                </select>
            </div>
            {/* Desktop Sidebar */}
            <aside className="w-64 bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-4 flex-shrink-0 hidden md:block">
                <nav className="space-y-4">
                    {reportCategories.map(category => (
                        <div key={category}>
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2 px-2">{category}</h3>
                            <div className="space-y-1">
                                {Object.entries(reportConfig).filter(([, config]) => config.category === category).map(([key, config]) => (
                                    <button 
                                        key={key} 
                                        onClick={() => setActiveReport(key as ReportType)}
                                        className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeReport === key ? 'bg-sky-500 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
                                    >
                                        {config.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </nav>
            </aside>
            <main className="flex-1 bg-slate-800 rounded-xl shadow-lg border border-slate-700 p-6 overflow-y-auto">
                <h2 className="text-2xl font-bold text-white mb-4">{reportConfig[activeReport].name}</h2>
                {renderActiveReport()}
            </main>
        </div>
    </div>
  );
};

// --- SUB-REPORTS ---
const TableWrapper: React.FC<{ headers: string[]; children: React.ReactNode; noData: boolean }> = ({ headers, children, noData }) => (
    <div className="overflow-x-auto">
        <table className="w-full text-left">
            <thead className="bg-slate-700/50">
                <tr>{headers.map(h => <th key={h} className="p-4 font-semibold text-white whitespace-nowrap">{h}</th>)}</tr>
            </thead>
            <tbody>
                {children}
                {noData && <tr><td colSpan={headers.length} className="text-center p-8 text-slate-500">No data available.</td></tr>}
            </tbody>
        </table>
    </div>
);

const SalesSummaryReport: React.FC<{ transactions: Transaction[]; currencySymbol: string; }> = ({ transactions, currencySymbol }) => {
    const summary = useMemo(() => {
        const totalRevenue = transactions.reduce((acc, t) => acc + t.total, 0);
        const totalOrders = transactions.length;
        return { totalRevenue, totalOrders, avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0 };
    }, [transactions]);
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard title="Total Revenue" value={`${currencySymbol}${summary.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} />
            <StatCard title="Total Orders" value={summary.totalOrders} />
            <StatCard title="Avg. Order Value" value={`${currencySymbol}${summary.avgOrderValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} />
        </div>
    );
};

const MenuPerformanceReport: React.FC<{ transactions: Transaction[]; currencySymbol: string; }> = ({ transactions, currencySymbol }) => {
    const performance = useMemo(() => {
        const perf: Record<string, { name: string; category: string; sold: number; revenue: number }> = {};
        transactions.forEach(t => t.items.forEach(item => {
            if (item.id < 0) return; // Skip non-menu items like credit settlements
            if (!perf[item.id]) perf[item.id] = { name: item.name, category: item.category, sold: 0, revenue: 0 };
            perf[item.id].sold += item.quantity;
            perf[item.id].revenue += item.price * item.quantity;
        }));
        return Object.values(perf).sort((a, b) => b.revenue - a.revenue);
    }, [transactions]);
    return (
        <TableWrapper headers={["Item Name", "Category", "Quantity Sold", "Total Revenue"]} noData={performance.length === 0}>
            {performance.map(item => (
                <tr key={item.name} className="border-t border-slate-700">
                    <td className="p-4 text-slate-300">{item.name}</td>
                    <td className="p-4 text-slate-300">{item.category}</td>
                    <td className="p-4 text-slate-300">{item.sold}</td>
                    <td className="p-4 text-slate-300">{currencySymbol}{item.revenue.toFixed(2)}</td>
                </tr>
            ))}
        </TableWrapper>
    );
};

const TransactionLogReport: React.FC<{ transactions: Transaction[]; currencySymbol: string; }> = ({ transactions, currencySymbol }) => {
    const headers = ["Date", "Table/Type", "Customer", "Total", "Payment Method"];
    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return (
        <TableWrapper headers={headers} noData={sortedTransactions.length === 0}>
            {sortedTransactions.map(t => (
                <tr key={t.id} className="border-t border-slate-700">
                    <td className="p-4 text-slate-300">{new Date(t.date).toLocaleString()}</td>
                    <td className="p-4 text-slate-300">{t.tableName}</td>
                    <td className="p-4 text-slate-300">{t.customerName || 'Walk-in'}</td>
                    <td className="p-4 text-slate-300">{currencySymbol}{t.total.toFixed(2)}</td>
                    <td className="p-4 text-slate-300 capitalize">{t.paymentMethod}</td>
                </tr>
            ))}
        </TableWrapper>
    );
};

const CustomerListReport: React.FC<{ customers: Customer[]; currencySymbol: string; }> = ({ customers, currencySymbol }) => (
    <TableWrapper headers={["Name", "Contact", "Visits", "Total Spent", "Credit Balance"]} noData={customers.length === 0}>
        {customers.map(c => (
            <tr key={c.id} className="border-t border-slate-700">
                <td className="p-4 text-slate-300">{c.name}</td>
                <td className="p-4 text-slate-300">{c.phone}</td>
                <td className="p-4 text-slate-300">{c.totalVisits}</td>
                <td className="p-4 text-slate-300">{currencySymbol}{c.totalSpent.toFixed(2)}</td>
                <td className={`p-4 font-semibold ${c.creditBalance > 0 ? 'text-red-400' : 'text-slate-300'}`}>{currencySymbol}{c.creditBalance.toFixed(2)}</td>
            </tr>
        ))}
    </TableWrapper>
);

const CustomerSalesReport: React.FC<{ transactions: Transaction[]; currencySymbol: string; }> = ({ transactions, currencySymbol }) => {
    const salesByCustomer = useMemo(() => {
        const sales: Record<number, { name: string; orders: number; total: number }> = {};
        transactions.forEach(t => {
            if (t.customerId && t.customerName) {
                if (!sales[t.customerId]) sales[t.customerId] = { name: t.customerName, orders: 0, total: 0 };
                sales[t.customerId].orders++;
                sales[t.customerId].total += t.total;
            }
        });
        return Object.values(sales).sort((a, b) => b.total - a.total);
    }, [transactions]);
    return (
        <TableWrapper headers={["Customer Name", "# of Orders", "Total Sales", "Avg. Order Value"]} noData={salesByCustomer.length === 0}>
            {salesByCustomer.map(c => (
                <tr key={c.name} className="border-t border-slate-700">
                    <td className="p-4 text-slate-300">{c.name}</td>
                    <td className="p-4 text-slate-300">{c.orders}</td>
                    <td className="p-4 text-slate-300">{currencySymbol}{c.total.toFixed(2)}</td>
                    <td className="p-4 text-slate-300">{currencySymbol}{(c.total/c.orders).toFixed(2)}</td>
                </tr>
            ))}
        </TableWrapper>
    );
};

const TopCustomersReport: React.FC<{ transactions: Transaction[]; currencySymbol: string; }> = ({ transactions, currencySymbol }) => {
    const topCustomers = useMemo(() => {
        const sales: Record<number, { name: string; total: number }> = {};
        transactions.forEach(t => {
            if (t.customerId && t.customerName) {
                if (!sales[t.customerId]) sales[t.customerId] = { name: t.customerName, total: 0 };
                sales[t.customerId].total += t.total;
            }
        });
        return Object.values(sales).sort((a, b) => b.total - a.total).slice(0, 10);
    }, [transactions]);
    return (
        <TableWrapper headers={["Rank", "Customer Name", "Total Revenue"]} noData={topCustomers.length === 0}>
            {topCustomers.map((c, i) => (
                <tr key={c.name} className="border-t border-slate-700">
                    <td className="p-4 text-slate-300">{i + 1}</td>
                    <td className="p-4 text-slate-300">{c.name}</td>
                    <td className="p-4 text-slate-300">{currencySymbol}{c.total.toFixed(2)}</td>
                </tr>
            ))}
        </TableWrapper>
    );
};

const CustomerLoyaltyReport: React.FC<{ customers: Customer[] }> = ({ customers }) => {
    const sortedCustomers = useMemo(() => [...customers].sort((a, b) => b.loyaltyPoints - a.loyaltyPoints), [customers]);
    return (
        <TableWrapper headers={["Rank", "Customer Name", "Loyalty Points"]} noData={sortedCustomers.length === 0}>
            {sortedCustomers.map((c, i) => (
                <tr key={c.id} className="border-t border-slate-700">
                    <td className="p-4 text-slate-300">{i + 1}</td>
                    <td className="p-4 text-slate-300">{c.name}</td>
                    <td className="p-4 text-slate-300">{c.loyaltyPoints}</td>
                </tr>
            ))}
        </TableWrapper>
    );
};

const ExpenseReport: React.FC<{ expenses: Expense[]; currencySymbol: string; }> = ({ expenses, currencySymbol }) => {
    const totalExpenses = useMemo(() => expenses.reduce((acc, e) => acc + e.amount, 0), [expenses]);
    return (
        <div>
            <div className="mb-6">
                <StatCard title="Total Expenses" value={`${currencySymbol}${totalExpenses.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} />
            </div>
            <TableWrapper headers={["Date", "Category", "Description", "Amount"]} noData={expenses.length === 0}>
                {expenses.map(e => (
                    <tr key={e.id} className="border-t border-slate-700">
                        <td className="p-4 text-slate-300">{new Date(e.date).toLocaleDateString()}</td>
                        <td className="p-4 text-slate-300">{e.category}</td>
                        <td className="p-4 text-slate-300">{e.description}</td>
                        <td className="p-4 text-slate-300">{currencySymbol}{e.amount.toFixed(2)}</td>
                    </tr>
                ))}
            </TableWrapper>
        </div>
    );
};

const PaymentMethodSummaryReport: React.FC<{ transactions: Transaction[]; currencySymbol: string; }> = ({ transactions, currencySymbol }) => {
    const summary = useMemo(() => {
        const paymentStats: Record<string, { count: number; total: number }> = {};
        
        transactions.forEach(t => {
            const method = t.paymentMethod || 'unknown';
            if (!paymentStats[method]) {
                paymentStats[method] = { count: 0, total: 0 };
            }
            paymentStats[method].count += 1;
            paymentStats[method].total += t.total;
        });

        return Object.entries(paymentStats)
            .map(([method, stats]) => ({ method, ...stats }))
            .sort((a, b) => b.total - a.total);

    }, [transactions]);

    return (
        <TableWrapper headers={["Payment Method", "Number of Transactions", "Total Revenue"]} noData={summary.length === 0}>
            {summary.map(item => (
                <tr key={item.method} className="border-t border-slate-700">
                    <td className="p-4 text-slate-300 capitalize">{item.method}</td>
                    <td className="p-4 text-slate-300">{item.count}</td>
                    <td className="p-4 text-slate-300">{currencySymbol}{item.total.toFixed(2)}</td>
                </tr>
            ))}
        </TableWrapper>
    );
};

const CreditReport: React.FC<{ customers: Customer[]; currencySymbol: string; }> = ({ customers, currencySymbol }) => {
    const customersWithCredit = useMemo(() => {
        return customers.filter(c => c.creditBalance > 0).sort((a, b) => b.creditBalance - a.creditBalance);
    }, [customers]);

    return (
        <TableWrapper headers={["Customer Name", "Phone", "Outstanding Credit"]} noData={customersWithCredit.length === 0}>
            {customersWithCredit.map(c => (
                <tr key={c.id} className="border-t border-slate-700">
                    <td className="p-4 text-slate-300">{c.name}</td>
                    <td className="p-4 text-slate-300">{c.phone}</td>
                    <td className="p-4 font-semibold text-red-400">{currencySymbol}{c.creditBalance.toFixed(2)}</td>
                </tr>
            ))}
        </TableWrapper>
    );
};
