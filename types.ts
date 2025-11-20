
import React from 'react';

export type View = 'dashboard' | 'tables' | 'menu' | 'inventory' | 'reports' | 'settings' | 'staff' | 'customers' | 'expenses';

export type PermissionAction = 'viewDashboard' | 'viewTables' | 'viewMenu' | 'viewInventory' | 'viewReports' | 'viewSettings' | 'viewStaff' | 'viewCustomers' | 'viewExpenses';

export enum TableStatus {
  Available = 'Available',
  Occupied = 'Occupied',
  Reserved = 'Reserved',
}

// Fix: Moved MenuItem interface before OrderItem to ensure it is defined before being extended.
export interface MenuItem {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  photo: string;
}

export interface OrderItem extends MenuItem {
  quantity: number;
}

export interface Table {
  id: number;
  name: string;
  capacity: number;
  status: TableStatus;
  order?: OrderItem[];
  orderTime?: Date;
}

export interface InventoryItem {
    id: string;
    name: string;
    category: 'Beans' | 'Milk' | 'Syrup' | 'Bakery' | 'Produce' | 'Other';
    quantity: number;
    unit: 'kg' | 'litre' | 'unit' | 'g';
}

export interface ChefSpecial {
    name: string;
    description: string;
}

// Staff Management Types
export interface Permissions {
  dashboard: boolean;
  tables: boolean;
  menu: boolean;
  inventory: boolean;
  reports: boolean;
  settings: boolean;
  staff: boolean;
  customers: boolean;
  expenses: boolean;
}

export interface StaffMember {
  id: number;
  name: string;
  designation: string;
  salary: number;
  photo: string;
  username: string;
  password: string;
  permissions: Permissions;
}

// Customer Management Types
export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  totalVisits: number;
  totalSpent: number;
  loyaltyPoints: number;
  photo: string;
  creditBalance: number;
}

// Expense Management Types
export interface Expense {
  id: string;
  date: string; // ISO string
  category: string;
  description: string;
  amount: number;
}

// Reporting Types
export interface Transaction {
  id: string;
  date: string; // Storing as ISO string for JSON compatibility
  tableName: string;
  items: OrderItem[];
  subtotal: number;
  taxAmount: number;
  serviceCharge: number;
  total: number;
  paymentMethod?: string;
  customerId?: number;
  customerName?: string;
  digitalBillSent?: boolean;
  type?: 'sale' | 'credit_settlement';
}


// Component Prop Types
export interface DashboardViewProps {
  tables: Table[];
  settings: Settings;
  inventoryItems: InventoryItem[];
  salesHistory: Transaction[];
}

export interface TablesViewProps {
  tables: Table[];
  onTableSelect: (table: Table) => void;
  onStatusChange: (tableId: number, newStatus: TableStatus) => void;
  onShowQrCode: (table: Table) => void;
}

export interface LoginViewProps {
    onLogin: (username: string, password: string) => void;
    error: string | null;
}

export interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  settings: Settings | null;
  loggedInUser: StaffMember;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  lastSyncTime: Date | null;
  onSync: () => void;
  isSyncing: boolean;
}

export interface BillModalProps {
  table: Table;
  onPaymentSuccess: (table: Table, paymentMethod: string, customerId?: number) => Promise<string>;
  onCloseModal: () => void;
  onConfirmBillSent: (transactionId: string) => void;
  salesHistory: Transaction[];
  settings: Settings;
  customers: Customer[];
  onAddNewCustomer: () => void;
  newlyAddedCustomerId: number | null;
  onAutoSelectComplete: () => void;
}

export interface MenuItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: MenuItem) => void;
  itemToEdit?: MenuItem | null;
  currencySymbol: string;
  menuItems: MenuItem[];
}

export interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: InventoryItem) => void;
  itemToEdit?: InventoryItem | null;
}

export interface StaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (staff: StaffMember) => void;
  staffToEdit?: StaffMember | null;
  currencySymbol: string;
}

export interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: Customer) => void;
  customerToEdit?: Customer | null;
  currencySymbol: string;
}

export interface CustomerHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  salesHistory: Transaction[];
  currencySymbol: string;
}

export interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (expense: Expense) => void;
  expenseToEdit?: Expense | null;
  currencySymbol: string;
}

export interface ExpenseViewProps {
  expenses: Expense[];
  onAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expenseId: string) => void;
  currencySymbol: string;
}

export interface MenuViewProps {
  settings: Settings;
  menuItems: MenuItem[];
  onAddItem: () => void;
  onEditItem: (item: MenuItem) => void;
  onDeleteItem: (itemId: number) => void;
}

export interface InventoryViewProps {
  inventoryItems: InventoryItem[];
  onAddItem: () => void;
  onEditItem: (item: InventoryItem) => void;
  onDeleteItem: (itemId: string) => void;
}

export interface OrderModalProps {
  table: Table;
  onClose: () => void;
  onPlaceOrder: (orderItems: OrderItem[]) => void;
  onShowBill: (orderItems: OrderItem[]) => void;
  settings: Settings;
  menuItems: MenuItem[];
}

export interface ReportsViewProps {
  salesHistory: Transaction[];
  customers: Customer[];
  expenses: Expense[];
  settings: Settings;
}

export interface SettingsViewProps {
  settings: Settings;
  onSettingsChange: (settings: Settings) => void;
  onResetData: () => void;
  tables: Table[];
  onTablesChange: (tables: Table[]) => void;
}

export interface StaffViewProps {
  staffMembers: StaffMember[];
  onAddStaff: () => void;
  onEditStaff: (staff: StaffMember) => void;
  onDeleteStaff: (staffId: number) => void;
}

export interface CustomerViewProps {
  customers: Customer[];
  salesHistory: Transaction[];
  onAddCustomer: () => void;
  onEditCustomer: (customer: Customer) => void;
  onDeleteCustomer: (customerId: number) => void;
  onSettleCredit: (customer: Customer) => void;
  currencySymbol: string;
}

export interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  table: Table | null;
  cafeName: string;
}

export interface QrMenuViewProps {
  settings: Settings;
  menuItems: MenuItem[];
  table: Table | null;
}

export interface SettleCreditModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onSettle: (customer: Customer, amount: number, paymentMethod: string) => Promise<void>;
  settings: Settings;
}


// Settings Types
export type ThemeColor = 'sky' | 'indigo' | 'teal' | 'rose';

export interface Tax {
  id: string;
  name: string;
  rate: number; // as a decimal, e.g., 0.08 for 8%
  enabled: boolean;
}

export interface Settings {
  general: {
    cafeName: string;
    currencySymbol: string;
  };
  theme: {
    primaryColor: ThemeColor;
  };
  billing: {
    taxes: Tax[];
    serviceCharge: number; // as a decimal
    headerText: string;
    footerText: string;
    upiId: string;
    upiQrCodeImage: string; // base64 data URL
  };
  features: {
    aiSpecialsEnabled: boolean;
    paymentMethods: {
      cash: boolean;
      card: boolean;
      upi: boolean;
      paytm: boolean;
    };
  };
}
