
import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TablesView } from './components/TablesView';
import { MenuView } from './components/MenuView';
import { InventoryView } from './components/InventoryView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { StaffView } from './components/StaffView';
import { CustomerView } from './components/CustomerView';
import { ExpenseView } from './components/ExpenseView';
import { OrderModal } from './components/OrderModal';
import { BillModal } from './components/BillModal';
import { MenuItemModal } from './components/MenuItemModal';
import { StaffModal } from './components/StaffModal';
import { CustomerModal } from './components/CustomerModal';
import { ExpenseModal } from './components/ExpenseModal';
import { LoginView } from './components/LoginView';
import { InventoryModal } from './components/InventoryModal';
import { QrCodeModal } from './components/QrCodeModal';
import { QrMenuView } from './components/QrMenuView';
import { SettleCreditModal } from './components/SettleCreditModal';
import * as api from './services/api';
import permissionsService from './services/permissions';
import type { View, Table, OrderItem, Settings, MenuItem, StaffMember, Customer, Transaction, Expense, TableStatus, InventoryItem, PermissionAction } from './types';

const FullScreenLoader: React.FC = () => (
  <div className="w-full h-screen flex justify-center items-center">
    <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-sky-500"></div>
  </div>
);

const AccessDenied: React.FC = () => (
    <div className="text-center p-10 bg-slate-800 rounded-lg m-auto">
        <h2 className="text-2xl font-bold text-red-400">Access Denied</h2>
        <p className="text-slate-400 mt-2">You do not have permission to view this page.</p>
    </div>
);

const App: React.FC = () => {
  const [loggedInUser, setLoggedInUser] = useState<StaffMember | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSessionChecked, setIsSessionChecked] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const [view, setView] = useState<View>('dashboard');
  
  const [tables, setTables] = useState<Table[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [salesHistory, setSalesHistory] = useState<Transaction[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

  const [activeTable, setActiveTable] = useState<Table | null>(null);
  const [tableForBill, setTableForBill] = useState<Table | null>(null);
  const [isOrderModalOpen, setOrderModalOpen] = useState(false);
  const [isBillModalOpen, setBillModalOpen] = useState(false);
  const [isMenuItemModalOpen, setMenuItemModalOpen] = useState(false);
  const [isInventoryModalOpen, setInventoryModalOpen] = useState(false);
  const [isStaffModalOpen, setStaffModalOpen] = useState(false);
  const [isCustomerModalOpen, setCustomerModalOpen] = useState(false);
  const [isExpenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [editingInventoryItem, setEditingInventoryItem] = useState<InventoryItem | null>(null);
  const [editingStaffMember, setEditingStaffMember] = useState<StaffMember | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [newlyAddedCustomerId, setNewlyAddedCustomerId] = useState<number | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // QR Menu State
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [tableForQr, setTableForQr] = useState<Table | null>(null);
  const [publicView, setPublicView] = useState<{view: 'qr-menu', tableId: number} | null>(null);
  
  // Public data needs to be loaded without login
  const [isPublicDataLoading, setIsPublicDataLoading] = useState(true);
  const [publicSettings, setPublicSettings] = useState<Settings | null>(null);
  const [publicMenuItems, setPublicMenuItems] = useState<MenuItem[]>([]);
  const [publicTables, setPublicTables] = useState<Table[]>([]);

  // Credit Management State
  const [isSettleCreditModalOpen, setIsSettleCreditModalOpen] = useState(false);
  const [customerForCredit, setCustomerForCredit] = useState<Customer | null>(null);

  // Check for public view mode or check session on initial load
  useEffect(() => {
    const initializeApp = async () => {
        const params = new URLSearchParams(window.location.search);
        const viewParam = params.get('view');
        const tableIdParam = params.get('tableId');

        if (viewParam === 'qr-menu' && tableIdParam) {
            setPublicView({ view: 'qr-menu', tableId: parseInt(tableIdParam, 10) });
            setIsSessionChecked(true); // Public view doesn't need session auth
        } else {
            // This is the admin view, check for a logged in user.
            try {
                const user = await api.getSession();
                setLoggedInUser(user);
            } catch (error) {
                console.error("Failed to check session", error);
            } finally {
                setIsSessionChecked(true);
            }
        }
    };
    initializeApp();
  }, []);

  // Load data for public view
  useEffect(() => {
    const loadPublicData = async () => {
      if (!publicView) return;
      setIsPublicDataLoading(true);
      try {
        const [settingsData, menuItemsData, tablesData] = await Promise.all([
          api.getSettings(),
          api.getMenuItems(),
          api.getTables()
        ]);
        setPublicSettings(settingsData);
        setPublicMenuItems(menuItemsData);
        setPublicTables(tablesData);
      } catch (error) {
        console.error("Failed to load public data", error);
      } finally {
        setIsPublicDataLoading(false);
      }
    };
    loadPublicData();
  }, [publicView]);

  const loadData = useCallback(async () => {
    if (!loggedInUser || isSyncing) return;

    setIsSyncing(true);
    // Only show full-screen loader on the very first load
    if (isDataLoading) {
      setIsDataLoading(true);
    }
    
    try {
      const [
        tablesData,
        menuItemsData,
        inventoryData,
        staffData,
        customerData,
        salesData,
        expenseData,
        settingsData
      ] = await Promise.all([
        api.getTables(),
        api.getMenuItems(),
        api.getInventoryItems(),
        api.getStaffMembers(),
        api.getCustomers(),
        api.getSalesHistory(),
        api.getExpenses(),
        api.getSettings()
      ]);
      setTables(tablesData);
      setMenuItems(menuItemsData);
      setInventoryItems(inventoryData);
      setStaffMembers(staffData);
      setCustomers(customerData);
      setSalesHistory(salesData);
      setExpenses(expenseData);
      setSettings(settingsData);
    } catch (error) {
      console.error("Failed to load application data", error);
    } finally {
      if (isDataLoading) {
          setIsDataLoading(false);
      }
      setLastSyncTime(new Date());
      setIsSyncing(false);
    }
  }, [loggedInUser, isDataLoading, isSyncing]);

  // Load and periodically refresh main app data to simulate real-time updates
  useEffect(() => {
    if (loggedInUser && !publicView) {
      loadData(); // Initial load

      // Poll for new data every 5 seconds to simulate real-time updates
      // from a server. In a real application, this would be replaced
      // with a WebSocket or a real-time database listener.
      const pollInterval = setInterval(loadData, 5000);

      // Clean up the interval when the component unmounts or user logs out
      return () => clearInterval(pollInterval);
    }
  }, [loggedInUser, publicView, loadData]);
  
  const handleLogin = async (username: string, password: string) => {
    try {
        const user = await api.login(username, password);
        if (user) {
          setLoggedInUser(user);
          setLoginError(null);
          
          const possibleViews: { view: View, action: PermissionAction }[] = [
             { view: 'dashboard', action: 'viewDashboard' },
             { view: 'tables', action: 'viewTables' },
             { view: 'menu', action: 'viewMenu' },
             { view: 'inventory', action: 'viewInventory' },
             { view: 'staff', action: 'viewStaff' },
             { view: 'customers', action: 'viewCustomers' },
             { view: 'expenses', action: 'viewExpenses' },
             { view: 'reports', action: 'viewReports' },
             { view: 'settings', action: 'viewSettings' },
          ];

          const firstAllowedView = possibleViews.find(v => permissionsService.can(user, v.action))?.view;

          // If user has no permissions, they'll see the Access Denied message.
          setView(firstAllowedView || 'dashboard');

        } else {
          setLoginError("Invalid username or password.");
        }
    } catch (error) {
        setLoginError("An error occurred during login.");
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setLoggedInUser(null);
    setTables([]);
    setMenuItems([]);
    setInventoryItems([]);
    setStaffMembers([]);
    setCustomers([]);
    setSalesHistory([]);
    setExpenses([]);
    setSettings(null);
  };

  const resetAppData = async () => {
    if (window.confirm("Are you sure you want to reset all application data? STAFF DATA WILL NOT BE AFFECTED. This action cannot be undone.")) {
      try {
        await api.resetData();
        await loadData();
        alert("Application data has been reset. Staff accounts were not affected.");
      } catch (error) {
        alert("Failed to reset data. Please try again.");
      }
    }
  }

  const handleTableSelect = (table: Table) => {
    setActiveTable(table);
    setOrderModalOpen(true);
  };

  const closeOrderModal = () => {
    setOrderModalOpen(false);
    setActiveTable(null);
  };
  
  const handlePlaceOrder = async (orderItems: OrderItem[]) => {
    if (!activeTable) return;

    const updatedTables = tables.map(t =>
      t.id === activeTable.id
        ? { ...t, status: 'Occupied', order: orderItems, orderTime: new Date() }
        : t
    );
    await api.saveTables(updatedTables);
    setTables(updatedTables);
    closeOrderModal();
  };
  
  const handleShowBill = async (orderItems: OrderItem[]) => {
    if (!activeTable) return;
    const updatedTableForBill = { ...activeTable, order: orderItems };
    const updatedTables = tables.map(t =>
      t.id === activeTable.id ? updatedTableForBill : t
    );
    await api.saveTables(updatedTables);
    setTables(updatedTables);
    setTableForBill(updatedTableForBill);
    setOrderModalOpen(false);
    setBillModalOpen(true);
  };
  
  const handlePaymentSuccess = async (table: Table, paymentMethod: string, customerId?: number): Promise<string> => {
    if (!table || !table.order || table.order.length === 0 || !settings) {
      throw new Error("Cannot process payment for an empty order.");
    }
    
    if (paymentMethod === 'credit' && !customerId) {
        throw new Error("A customer must be assigned to move a bill to credit.");
    }

    const subtotal = table.order.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const enabledTaxes = settings.billing.taxes.filter(t => t.enabled);
    const taxAmount = enabledTaxes.reduce((acc, tax) => acc + (subtotal * tax.rate), 0);
    const serviceCharge = subtotal * settings.billing.serviceCharge;
    const total = subtotal + taxAmount + serviceCharge;
    
    const customer = customers.find(c => c.id === customerId);

    const newTransaction: Transaction = {
      id: new Date().toISOString() + Math.random(),
      date: new Date().toISOString(),
      tableName: table.name,
      items: table.order,
      subtotal,
      taxAmount,
      serviceCharge,
      total,
      paymentMethod,
      customerId: customer?.id,
      customerName: customer?.name,
      digitalBillSent: false,
      type: 'sale',
    };
    
    const newSalesHistory = [...salesHistory, newTransaction];
    let newCustomers = customers;

    if (customer) {
        if (paymentMethod === 'credit') {
            newCustomers = customers.map(c => 
                c.id === customer.id 
                ? { ...c, creditBalance: (c.creditBalance || 0) + total, totalVisits: c.totalVisits + 1, totalSpent: c.totalSpent + total }
                : c
            );
        } else {
             newCustomers = customers.map(c => 
                c.id === customer.id 
                ? { ...c, totalVisits: c.totalVisits + 1, totalSpent: c.totalSpent + total }
                : c
            );
        }
    }

    const newTables = tables.map(t => 
      t.id === table.id 
        ? {...t, status: 'Available', order: [], orderTime: undefined}
        : t
    );

    await Promise.all([
      api.saveSalesHistory(newSalesHistory),
      api.saveCustomers(newCustomers),
      api.saveTables(newTables),
    ]);

    setSalesHistory(newSalesHistory);
    setCustomers(newCustomers);
    setTables(newTables);
    
    return newTransaction.id;
  };
  
  const handleConfirmBillSent = async (transactionId: string) => {
    const newSalesHistory = salesHistory.map(t => t.id === transactionId ? {...t, digitalBillSent: true} : t)
    await api.saveSalesHistory(newSalesHistory);
    setSalesHistory(newSalesHistory);
  };

  const handleCloseBillAndOrderModals = () => {
    setBillModalOpen(false);
    setActiveTable(null);
    setTableForBill(null);
  };

  const handleTableStatusChange = async (tableId: number, newStatus: TableStatus) => {
    const tableToUpdate = tables.find(t => t.id === tableId);
    if (!tableToUpdate) return;

    if (tableToUpdate.status === 'Occupied' && newStatus === 'Available') {
      if (!window.confirm(`Changing table ${tableToUpdate.name} to "Available" will clear its current order. Are you sure?`)) {
        return;
      }
    }
    
    const updatedTables = tables.map(t => {
      if (t.id === tableId) {
        if (newStatus === 'Available') {
          return { ...t, status: newStatus, order: [], orderTime: undefined };
        }
        return { ...t, status: newStatus };
      }
      return t;
    });

    await api.saveTables(updatedTables);
    setTables(updatedTables);
  };

  const handleOpenMenuItemModal = (item?: MenuItem) => {
    setEditingMenuItem(item || null);
    setMenuItemModalOpen(true);
  };

  const handleCloseMenuItemModal = () => {
    setEditingMenuItem(null);
    setMenuItemModalOpen(false);
  };

  const handleSaveMenuItem = async (itemToSave: MenuItem) => {
    const itemExists = menuItems.some(item => item.id === itemToSave.id);
    let updatedMenuItems;

    if (itemExists && itemToSave.id !== 0) {
      updatedMenuItems = menuItems.map(item => item.id === itemToSave.id ? itemToSave : item);
    } else {
      const newItem = {
          ...itemToSave,
          id: menuItems.length > 0 ? Math.max(...menuItems.map(i => i.id)) + 1 : 1,
      };
      updatedMenuItems = [...menuItems, newItem];
    }
    await api.saveMenuItems(updatedMenuItems);
    setMenuItems(updatedMenuItems);
    handleCloseMenuItemModal();
  };

  const handleDeleteMenuItem = async (itemId: number) => {
      if(window.confirm("Are you sure you want to delete this menu item? This action cannot be undone.")) {
          const newMenuItems = menuItems.filter(item => item.id !== itemId);
          await api.saveMenuItems(newMenuItems);
          setMenuItems(newMenuItems);
      }
  };

  const handleOpenInventoryModal = (item?: InventoryItem) => {
    setEditingInventoryItem(item || null);
    setInventoryModalOpen(true);
  };

  const handleCloseInventoryModal = () => {
    setEditingInventoryItem(null);
    setInventoryModalOpen(false);
  };

  const handleSaveInventoryItem = async (itemToSave: InventoryItem) => {
    let updatedItems;
    if (inventoryItems.some(item => item.id === itemToSave.id)) {
      updatedItems = inventoryItems.map(item => item.id === itemToSave.id ? itemToSave : item);
    } else {
      const newItem = {
          ...itemToSave,
          id: itemToSave.name.toLowerCase().replace(/\s+/g, '-') + `-${Date.now()}`,
      };
      updatedItems = [...inventoryItems, newItem];
    }
    await api.saveInventoryItems(updatedItems);
    setInventoryItems(updatedItems);
    handleCloseInventoryModal();
  };

  const handleDeleteInventoryItem = async (itemId: string) => {
    if (window.confirm("Are you sure you want to delete this inventory item?")) {
      const newItems = inventoryItems.filter(item => item.id !== itemId);
      await api.saveInventoryItems(newItems);
      setInventoryItems(newItems);
    }
  };

  const handleOpenStaffModal = (staff?: StaffMember) => {
    setEditingStaffMember(staff || null);
    setStaffModalOpen(true);
  };

  const handleCloseStaffModal = () => {
    setEditingStaffMember(null);
    setStaffModalOpen(false);
  };

  const handleSaveStaffMember = async (staffToSave: StaffMember) => {
    let updatedStaff;
    if (staffToSave.id !== 0) {
      updatedStaff = staffMembers.map(staff => staff.id === staffToSave.id ? staffToSave : staff);
    } else {
      const newStaff = {
          ...staffToSave,
          id: staffMembers.length > 0 ? Math.max(...staffMembers.map(s => s.id)) + 1 : 1,
      };
      updatedStaff = [...staffMembers, newStaff];
    }
    await api.saveStaffMembers(updatedStaff);
    setStaffMembers(updatedStaff);
    handleCloseStaffModal();
  };

  const handleDeleteStaffMember = async (staffId: number) => {
    if (window.confirm("Are you sure you want to delete this staff member?")) {
      const newStaff = staffMembers.filter(staff => staff.id !== staffId);
      await api.saveStaffMembers(newStaff);
      setStaffMembers(newStaff);
    }
  };

  const handleOpenCustomerModal = (customer?: Customer) => {
    setEditingCustomer(customer || null);
    setCustomerModalOpen(true);
  };

  const handleCloseCustomerModal = () => {
    setEditingCustomer(null);
    setCustomerModalOpen(false);
  };

  const handleSaveCustomer = async (customerToSave: Customer) => {
    let newId: number | null = null;
    let updatedCustomers;
    if (customerToSave.id !== 0) {
      updatedCustomers = customers.map(customer => customer.id === customerToSave.id ? customerToSave : customer);
    } else {
      const newCustomer = {
          ...customerToSave,
          id: customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1,
      };
      newId = newCustomer.id;
      updatedCustomers = [...customers, newCustomer];
    }
    await api.saveCustomers(updatedCustomers);
    setCustomers(updatedCustomers);
    handleCloseCustomerModal();
    if(newId) {
        setNewlyAddedCustomerId(newId);
    }
  };

  const handleDeleteCustomer = async (customerId: number) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      const newCustomers = customers.filter(customer => customer.id !== customerId);
      await api.saveCustomers(newCustomers);
      setCustomers(newCustomers);
    }
  };

  const handleOpenExpenseModal = (expense?: Expense) => {
    setEditingExpense(expense || null);
    setExpenseModalOpen(true);
  };

  const handleCloseExpenseModal = () => {
    setEditingExpense(null);
    setExpenseModalOpen(false);
  };

  const handleSaveExpense = async (expenseToSave: Expense) => {
    let updatedExpenses;
    if (expenses.some(exp => exp.id === expenseToSave.id)) {
      updatedExpenses = expenses.map(exp => exp.id === expenseToSave.id ? expenseToSave : exp);
    } else {
      const newExpense = {
          ...expenseToSave,
          id: `exp-${Date.now()}`,
      };
      updatedExpenses = [...expenses, newExpense];
    }
    await api.saveExpenses(updatedExpenses);
    setExpenses(updatedExpenses);
    handleCloseExpenseModal();
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (window.confirm("Are you sure you want to delete this expense record?")) {
      const newExpenses = expenses.filter(exp => exp.id !== expenseId);
      await api.saveExpenses(newExpenses);
      setExpenses(newExpenses);
    }
  };

  const handleSettingsChange = async (newSettings: Settings) => {
    await api.saveSettings(newSettings);
    setSettings(newSettings);
  };

  const handleTablesChange = async (newTables: Table[]) => {
    await api.saveTables(newTables);
    setTables(newTables);
  };

  // QR Menu Handlers
  const handleShowQrCode = (table: Table) => {
    setTableForQr(table);
    setIsQrModalOpen(true);
  };
  
  const handleCloseQrModal = () => {
    setIsQrModalOpen(false);
    setTableForQr(null);
  };

  // Credit Management Handlers
  const handleOpenSettleCreditModal = (customer: Customer) => {
    setCustomerForCredit(customer);
    setIsSettleCreditModalOpen(true);
  };

  const handleCloseSettleCreditModal = () => {
    setCustomerForCredit(null);
    setIsSettleCreditModalOpen(false);
  };

  const handleSettleCredit = async (customer: Customer, amount: number, paymentMethod: string) => {
    if (amount <= 0 || amount > customer.creditBalance) {
        alert("Invalid settlement amount.");
        return;
    }

    const newCustomers = customers.map(c => 
        c.id === customer.id 
            ? { ...c, creditBalance: c.creditBalance - amount }
            : c
    );

    const newTransaction: Transaction = {
        id: `credit-settle-${Date.now()}`,
        date: new Date().toISOString(),
        tableName: 'Credit Settlement',
        items: [{ id: -1, name: 'Credit Settlement', category: 'Payment', price: amount, stock: 0, photo: '', quantity: 1 }],
        subtotal: amount,
        taxAmount: 0,
        serviceCharge: 0,
        total: amount,
        paymentMethod,
        customerId: customer.id,
        customerName: customer.name,
        type: 'credit_settlement',
    };

    const newSalesHistory = [...salesHistory, newTransaction];
    
    await Promise.all([
        api.saveCustomers(newCustomers),
        api.saveSalesHistory(newSalesHistory)
    ]);

    setCustomers(newCustomers);
    setSalesHistory(newSalesHistory);
    handleCloseSettleCreditModal();
  };


  const renderView = () => {
    if (!settings) return null; // Should be covered by loader, but as a safeguard

    const actionMap: { [key in View]: PermissionAction } = {
        dashboard: 'viewDashboard',
        tables: 'viewTables',
        menu: 'viewMenu',
        inventory: 'viewInventory',
        reports: 'viewReports',
        settings: 'viewSettings',
        staff: 'viewStaff',
        customers: 'viewCustomers',
        expenses: 'viewExpenses',
    };

    const requiredPermission = actionMap[view];
    if (loggedInUser && !permissionsService.can(loggedInUser, requiredPermission)) {
        return <AccessDenied />;
    }

    switch (view) {
      case 'dashboard':
        return <DashboardView tables={tables} settings={settings} inventoryItems={inventoryItems} salesHistory={salesHistory} />;
      case 'tables':
        return <TablesView tables={tables} onTableSelect={handleTableSelect} onStatusChange={handleTableStatusChange} onShowQrCode={handleShowQrCode} />;
      case 'menu':
        return <MenuView 
                  settings={settings}
                  menuItems={menuItems}
                  onAddItem={() => handleOpenMenuItemModal()}
                  onEditItem={handleOpenMenuItemModal}
                  onDeleteItem={handleDeleteMenuItem}
               />;
      case 'inventory':
        return <InventoryView
                  inventoryItems={inventoryItems}
                  onAddItem={() => handleOpenInventoryModal()}
                  onEditItem={handleOpenInventoryModal}
                  onDeleteItem={handleDeleteInventoryItem}
                />;
      case 'reports':
        return <ReportsView salesHistory={salesHistory} customers={customers} expenses={expenses} settings={settings} />;
      case 'staff':
        return <StaffView 
                  staffMembers={staffMembers}
                  onAddStaff={() => handleOpenStaffModal()}
                  onEditStaff={handleOpenStaffModal}
                  onDeleteStaff={handleDeleteStaffMember}
                />;
      case 'customers':
        return <CustomerView 
                  customers={customers}
                  salesHistory={salesHistory}
                  onAddCustomer={() => handleOpenCustomerModal()}
                  onEditCustomer={handleOpenCustomerModal}
                  onDeleteCustomer={handleDeleteCustomer}
                  onSettleCredit={handleOpenSettleCreditModal}
                  currencySymbol={settings.general.currencySymbol}
                />;
      case 'expenses':
        return <ExpenseView 
                  expenses={expenses}
                  onAddExpense={() => handleOpenExpenseModal()}
                  onEditExpense={handleOpenExpenseModal}
                  onDeleteExpense={handleDeleteExpense}
                  currencySymbol={settings.general.currencySymbol}
                />;
      case 'settings':
        return <SettingsView 
                  settings={settings} 
                  onSettingsChange={handleSettingsChange}
                  onResetData={resetAppData} 
                  tables={tables} 
                  onTablesChange={handleTablesChange}
                />;
      default:
        return <DashboardView tables={tables} settings={settings} inventoryItems={inventoryItems} salesHistory={salesHistory} />;
    }
  };

  // Public View Rendering
  if (publicView) {
      if (isPublicDataLoading || !publicSettings) {
          return <FullScreenLoader />;
      }
      const tableForMenu = publicTables.find(t => t.id === publicView.tableId) || null;
      return <QrMenuView settings={publicSettings} menuItems={publicMenuItems} table={tableForMenu} />;
  }
  
  if (!isSessionChecked) {
    return <FullScreenLoader />;
  }
  
  if (!loggedInUser) {
    return <LoginView onLogin={handleLogin} error={loginError} />;
  }
  
  if (isDataLoading || !settings) {
     return (
        <div className="flex h-screen bg-slate-900 font-sans">
            <Sidebar 
                currentView={view} 
                setView={setView} 
                settings={settings}
                loggedInUser={loggedInUser}
                onLogout={handleLogout}
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                lastSyncTime={lastSyncTime}
                onSync={loadData}
                isSyncing={isSyncing}
            />
            <div className="flex-1 flex justify-center items-center">
                <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-sky-500"></div>
            </div>
        </div>
     );
  }

  return (
    <div className="flex h-screen bg-slate-900 font-sans">
      <Sidebar 
        currentView={view} 
        setView={setView} 
        settings={settings}
        loggedInUser={loggedInUser}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        lastSyncTime={lastSyncTime}
        onSync={loadData}
        isSyncing={isSyncing}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden p-4 flex justify-between items-center bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 flex-shrink-0">
            <span className="text-xl font-bold text-white tracking-wider">{settings.general.cafeName}</span>
            <button onClick={() => setIsSidebarOpen(true)} className="p-1 rounded-md text-slate-300 hover:bg-slate-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
        </div>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {renderView()}
        </main>
      </div>
      {isOrderModalOpen && activeTable && (
        <OrderModal
          table={activeTable}
          onClose={closeOrderModal}
          onPlaceOrder={handlePlaceOrder}
          onShowBill={handleShowBill}
          settings={settings}
          menuItems={menuItems}
        />
      )}
      {isBillModalOpen && tableForBill && (
         <BillModal 
            table={tableForBill} 
            onPaymentSuccess={handlePaymentSuccess}
            onCloseModal={handleCloseBillAndOrderModals}
            onConfirmBillSent={handleConfirmBillSent}
            salesHistory={salesHistory}
            settings={settings} 
            customers={customers} 
            onAddNewCustomer={() => handleOpenCustomerModal()}
            newlyAddedCustomerId={newlyAddedCustomerId}
            onAutoSelectComplete={() => setNewlyAddedCustomerId(null)}
         />
      )}
      {isMenuItemModalOpen && (
        <MenuItemModal
          isOpen={isMenuItemModalOpen}
          onClose={handleCloseMenuItemModal}
          onSave={handleSaveMenuItem}
          itemToEdit={editingMenuItem}
          currencySymbol={settings.general.currencySymbol}
          menuItems={menuItems}
        />
      )}
      {isInventoryModalOpen && (
        <InventoryModal
          isOpen={isInventoryModalOpen}
          onClose={handleCloseInventoryModal}
          onSave={handleSaveInventoryItem}
          itemToEdit={editingInventoryItem}
        />
      )}
      {isStaffModalOpen && (
        <StaffModal
          isOpen={isStaffModalOpen}
          onClose={handleCloseStaffModal}
          onSave={handleSaveStaffMember}
          staffToEdit={editingStaffMember}
          currencySymbol={settings.general.currencySymbol}
        />
      )}
      {isCustomerModalOpen && (
        <CustomerModal
          isOpen={isCustomerModalOpen}
          onClose={handleCloseCustomerModal}
          onSave={handleSaveCustomer}
          customerToEdit={editingCustomer}
          currencySymbol={settings.general.currencySymbol}
        />
      )}
      {isExpenseModalOpen && (
        <ExpenseModal
          isOpen={isExpenseModalOpen}
          onClose={handleCloseExpenseModal}
          onSave={handleSaveExpense}
          expenseToEdit={editingExpense}
          currencySymbol={settings.general.currencySymbol}
        />
      )}
      {isQrModalOpen && settings && (
        <QrCodeModal 
          isOpen={isQrModalOpen}
          onClose={handleCloseQrModal}
          table={tableForQr}
          cafeName={settings.general.cafeName}
        />
      )}
      {isSettleCreditModalOpen && settings && (
        <SettleCreditModal
            isOpen={isSettleCreditModalOpen}
            onClose={handleCloseSettleCreditModal}
            customer={customerForCredit}
            onSettle={handleSettleCredit}
            settings={settings}
        />
      )}
    </div>
  );
};

export default App;
