import type { Table, MenuItem, InventoryItem, Settings, StaffMember, Customer, Transaction, Expense } from '../types';
import { INITIAL_TABLES, INITIAL_SETTINGS, INITIAL_MENU_ITEMS, INITIAL_STAFF_MEMBERS, INITIAL_CUSTOMERS, INITIAL_SALES_HISTORY, INITIAL_EXPENSES, INITIAL_INVENTORY } from '../constants';

const MOCK_LATENCY = 200; // ms

const simulateNetwork = <T>(data: T): Promise<T> => {
    return new Promise(resolve => {
        setTimeout(() => resolve(data), MOCK_LATENCY);
    });
};

const getFromStorage = <T>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
        console.error(`Failed to parse ${key} from localStorage`, e);
        return defaultValue;
    }
};

const saveToStorage = <T>(key: string, data: T): void => {
    localStorage.setItem(key, JSON.stringify(data));
};

// --- Keys ---
const TABLES_KEY = 'cafeRMSTables';
const MENU_ITEMS_KEY = 'cafeRMSMenuItems';
const INVENTORY_KEY = 'cafeRMSInventory';
const STAFF_KEY = 'cafeRMSStaff';
const CUSTOMERS_KEY = 'cafeRMSCustomers';
const SALES_HISTORY_KEY = 'cafeRMSSalesHistory';
const EXPENSES_KEY = 'cafeRMSExpenses';
const SETTINGS_KEY = 'cafeRMSSettings';
const SESSION_KEY = 'cafeRMSLoggedInUserId';

// --- Auth ---
export const login = async (username: string, password: string): Promise<StaffMember | null> => {
    const staffMembers = getFromStorage(STAFF_KEY, INITIAL_STAFF_MEMBERS);
    const user = staffMembers.find(s => s.username === username && s.password === password);
    if (user) {
        localStorage.setItem(SESSION_KEY, user.id.toString());
        return simulateNetwork(user);
    }
    return simulateNetwork(null);
};

export const logout = async (): Promise<void> => {
    localStorage.removeItem(SESSION_KEY);
    return simulateNetwork(undefined);
};

export const getSession = async (): Promise<StaffMember | null> => {
    const staffMembers = getFromStorage(STAFF_KEY, INITIAL_STAFF_MEMBERS);
    const userId = localStorage.getItem(SESSION_KEY);
    if (userId) {
        const user = staffMembers.find(s => s.id === parseInt(userId, 10));
        return simulateNetwork(user || null);
    }
    return simulateNetwork(null);
};


// --- Data API ---

export const getTables = (): Promise<Table[]> => {
    const data = getFromStorage(TABLES_KEY, INITIAL_TABLES);
    const parsed = data.map((table: Table) => ({
        ...table,
        orderTime: table.orderTime ? new Date(table.orderTime) : undefined,
    }));
    return simulateNetwork(parsed);
};
export const saveTables = (data: Table[]): Promise<void> => {
    saveToStorage(TABLES_KEY, data);
    return simulateNetwork(undefined);
};

export const getMenuItems = (): Promise<MenuItem[]> => simulateNetwork(getFromStorage(MENU_ITEMS_KEY, INITIAL_MENU_ITEMS));
export const saveMenuItems = (data: MenuItem[]): Promise<void> => {
    saveToStorage(MENU_ITEMS_KEY, data);
    return simulateNetwork(undefined);
};

export const getInventoryItems = (): Promise<InventoryItem[]> => simulateNetwork(getFromStorage(INVENTORY_KEY, INITIAL_INVENTORY));
export const saveInventoryItems = (data: InventoryItem[]): Promise<void> => {
    saveToStorage(INVENTORY_KEY, data);
    return simulateNetwork(undefined);
};

export const getStaffMembers = (): Promise<StaffMember[]> => simulateNetwork(getFromStorage(STAFF_KEY, INITIAL_STAFF_MEMBERS));
export const saveStaffMembers = (data: StaffMember[]): Promise<void> => {
    saveToStorage(STAFF_KEY, data);
    return simulateNetwork(undefined);
};

export const getCustomers = (): Promise<Customer[]> => simulateNetwork(getFromStorage(CUSTOMERS_KEY, INITIAL_CUSTOMERS));
export const saveCustomers = (data: Customer[]): Promise<void> => {
    saveToStorage(CUSTOMERS_KEY, data);
    return simulateNetwork(undefined);
};

export const getSalesHistory = (): Promise<Transaction[]> => simulateNetwork(getFromStorage(SALES_HISTORY_KEY, INITIAL_SALES_HISTORY));
export const saveSalesHistory = (data: Transaction[]): Promise<void> => {
    saveToStorage(SALES_HISTORY_KEY, data);
    return simulateNetwork(undefined);
};

export const getExpenses = (): Promise<Expense[]> => simulateNetwork(getFromStorage(EXPENSES_KEY, INITIAL_EXPENSES));
export const saveExpenses = (data: Expense[]): Promise<void> => {
    saveToStorage(EXPENSES_KEY, data);
    return simulateNetwork(undefined);
};

export const getSettings = (): Promise<Settings> => simulateNetwork(getFromStorage(SETTINGS_KEY, INITIAL_SETTINGS));
export const saveSettings = (data: Settings): Promise<void> => {
    saveToStorage(SETTINGS_KEY, data);
    return simulateNetwork(undefined);
};

export const resetData = async (): Promise<void> => {
    // Staff data is not reset
    localStorage.removeItem(TABLES_KEY);
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(MENU_ITEMS_KEY);
    localStorage.removeItem(INVENTORY_KEY);
    localStorage.removeItem(CUSTOMERS_KEY);
    localStorage.removeItem(SALES_HISTORY_KEY);
    localStorage.removeItem(EXPENSES_KEY);
    return simulateNetwork(undefined);
};
