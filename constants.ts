import type { Table, MenuItem, InventoryItem, Settings, StaffMember, Customer, Transaction, Expense } from './types';
import { TableStatus } from './types';

export const INITIAL_TABLES: Table[] = [
  { id: 1, name: 'T1', capacity: 2, status: TableStatus.Available },
  { id: 2, name: 'T2', capacity: 4, status: TableStatus.Available },
  { id: 3, name: 'T3', capacity: 2, status: TableStatus.Occupied, order: [{ id: 1, name: 'Espresso', category: 'Coffee', price: 150, stock: 100, photo: 'https://picsum.photos/id/431/200/200', quantity: 2}], orderTime: new Date(Date.now() - 10 * 60000)},
  { id: 4, name: 'T4', capacity: 6, status: TableStatus.Available },
  { id: 5, name: 'T5', capacity: 4, status: TableStatus.Reserved },
  { id: 6, name: 'T6', capacity: 2, status: TableStatus.Available },
  { id: 7, name: 'T7', capacity: 4, status: TableStatus.Available },
  { id: 8, name: 'T8', capacity: 8, status: TableStatus.Available },
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Mocktails
  { id: 1, name: 'Virgin Mojito', category: 'Mocktails', price: 220, stock: 50, photo: 'https://picsum.photos/seed/mojito/200/200' },
  { id: 2, name: 'Blue Lagoon', category: 'Mocktails', price: 250, stock: 50, photo: 'https://picsum.photos/seed/lagoon/200/200' },
  
  // Coffee
  { id: 3, name: 'Espresso', category: 'Coffee', price: 150, stock: 100, photo: 'https://picsum.photos/id/431/200/200' },
  { id: 4, name: 'Latte', category: 'Coffee', price: 250, stock: 80, photo: 'https://picsum.photos/id/326/200/200' },
  { id: 5, name: 'Cappuccino', category: 'Coffee', price: 250, stock: 80, photo: 'https://picsum.photos/id/30/200/200' },

  // Iced Coffee
  { id: 6, name: 'Cold Brew', category: 'Iced Coffee', price: 280, stock: 60, photo: 'https://picsum.photos/seed/coldbrew/200/200' },
  { id: 7, name: 'Iced Americano', category: 'Iced Coffee', price: 220, stock: 70, photo: 'https://picsum.photos/seed/icedamericano/200/200' },

  // Iced Tea
  { id: 8, name: 'Lemon Iced Tea', category: 'Iced Tea', price: 180, stock: 100, photo: 'https://picsum.photos/seed/lemontea/200/200' },
  { id: 9, name: 'Peach Iced Tea', category: 'Iced Tea', price: 200, stock: 100, photo: 'https://picsum.photos/seed/peachtea/200/200' },
  
  // Tea
  { id: 10, name: 'Green Tea', category: 'Tea', price: 120, stock: 150, photo: 'https://picsum.photos/id/425/200/200' },
  { id: 11, name: 'Masala Chai', category: 'Tea', price: 100, stock: 200, photo: 'https://picsum.photos/seed/chai/200/200' },

  // Frappe
  { id: 12, name: 'Chocolate Frappe', category: 'Frappe', price: 320, stock: 50, photo: 'https://picsum.photos/seed/chocofrappe/200/200' },
  { id: 13, name: 'Caramel Frappe', category: 'Frappe', price: 340, stock: 50, photo: 'https://picsum.photos/seed/caramelfrappe/200/200' },

  // Maggi
  { id: 14, name: 'Classic Maggi', category: 'Maggi', price: 120, stock: 100, photo: 'https://picsum.photos/seed/maggi1/200/200' },
  { id: 15, name: 'Veggie Maggi', category: 'Maggi', price: 150, stock: 80, photo: 'https://picsum.photos/seed/maggi2/200/200' },

  // Sandwich
  { id: 16, name: 'Veg Club Sandwich', category: 'Sandwich', price: 350, stock: 40, photo: 'https://picsum.photos/seed/clubsandwich/200/200' },
  { id: 17, name: 'Paneer Tikka Sandwich', category: 'Sandwich', price: 380, stock: 35, photo: 'https://picsum.photos/seed/paneersandwich/200/200' },

  // Pizza
  { id: 18, name: 'Margherita Pizza', category: 'Pizza', price: 450, stock: 30, photo: 'https://picsum.photos/seed/pizza1/200/200' },
  { id: 19, name: 'Veggie Supreme Pizza', category: 'Pizza', price: 550, stock: 25, photo: 'https://picsum.photos/seed/pizza2/200/200' },

  // Burger
  { id: 20, name: 'Classic Veg Burger', category: 'Burger', price: 300, stock: 40, photo: 'https://picsum.photos/seed/burger1/200/200' },
  { id: 21, name: 'Spicy Paneer Burger', category: 'Burger', price: 380, stock: 30, photo: 'https://picsum.photos/seed/burger2/200/200' },

  // Pasta
  { id: 22, name: 'Arrabiata Pasta', category: 'Pasta', price: 420, stock: 30, photo: 'https://picsum.photos/seed/pasta1/200/200' },
  { id: 23, name: 'Alfredo Pasta', category: 'Pasta', price: 450, stock: 30, photo: 'https://picsum.photos/seed/pasta2/200/200' },
  
  // Fries
  { id: 24, name: 'Classic Salted Fries', category: 'Fries', price: 180, stock: 100, photo: 'https://picsum.photos/seed/fries1/200/200' },
  { id: 25, name: 'Peri Peri Fries', category: 'Fries', price: 220, stock: 100, photo: 'https://picsum.photos/seed/fries2/200/200' },

  // Toast
  { id: 26, name: 'Chilli Cheese Toast', category: 'Toast', price: 250, stock: 50, photo: 'https://picsum.photos/seed/toast1/200/200' },
  { id: 27, name: 'Avocado Toast', category: 'Toast', price: 350, stock: 30, photo: 'https://picsum.photos/seed/toast2/200/200' },

  // Meals
  { id: 28, name: 'North Indian Thali', category: 'Meals', price: 600, stock: 20, photo: 'https://picsum.photos/seed/meal1/200/200' },
  { id: 29, name: 'Paneer Butter Masala Combo', category: 'Meals', price: 550, stock: 25, photo: 'https://picsum.photos/seed/meal2/200/200' },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
    { id: 'coffee-beans', name: 'Arabica Coffee Beans', category: 'Beans', quantity: 20, unit: 'kg' },
    { id: 'whole-milk', name: 'Whole Milk', category: 'Milk', quantity: 15, unit: 'litre' },
    { id: 'oat-milk', name: 'Oat Milk', category: 'Milk', quantity: 10, unit: 'litre' },
    { id: 'vanilla-syrup', name: 'Vanilla Syrup', category: 'Syrup', quantity: 5, unit: 'litre' },
    { id: 'croissants', name: 'Frozen Croissants', category: 'Bakery', quantity: 100, unit: 'unit' },
    { id: 'tomatoes', name: 'Tomatoes', category: 'Produce', quantity: 5, unit: 'kg' },
    { id: 'lettuce', name: 'Lettuce', category: 'Produce', quantity: 3, unit: 'kg' },
    { id: 'turkey-slices', name: 'Turkey Slices', category: 'Produce', quantity: 2, unit: 'kg' },
    { id: 'flour', name: 'All-purpose Flour', category: 'Bakery', quantity: 25, unit: 'kg' },
    { id: 'sugar', name: 'Granulated Sugar', category: 'Bakery', quantity: 15, unit: 'kg' },
];

export const INITIAL_STAFF_MEMBERS: StaffMember[] = [
  { 
    id: 1, 
    name: 'Jane Doe', 
    designation: 'Manager', 
    salary: 60000, 
    photo: 'https://picsum.photos/seed/person1/200/200',
    username: 'manager',
    password: 'password123',
    permissions: { dashboard: true, tables: true, menu: true, inventory: true, reports: true, settings: true, staff: true, customers: true, expenses: true }
  },
  { 
    id: 2, 
    name: 'John Smith', 
    designation: 'Cashier', 
    salary: 35000, 
    photo: 'https://picsum.photos/seed/person2/200/200',
    username: 'cashier',
    password: 'password123',
    permissions: { dashboard: true, tables: true, menu: false, inventory: false, reports: false, settings: false, staff: false, customers: true, expenses: false }
  },
  { 
    id: 3, 
    name: 'Emily White', 
    designation: 'Barista', 
    salary: 38000, 
    photo: 'https://picsum.photos/seed/person3/200/200',
    username: 'barista',
    password: 'password123',
    permissions: { dashboard: false, tables: true, menu: true, inventory: false, reports: false, settings: false, staff: false, customers: false, expenses: false }
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 1,
    name: 'Alice Johnson',
    phone: '919876543210',
    email: 'alice.j@example.com',
    totalVisits: 12,
    totalSpent: 8500,
    loyaltyPoints: 425,
    photo: 'https://picsum.photos/seed/customer1/200/200',
    creditBalance: 0,
  },
  {
    id: 2,
    name: 'Bob Williams',
    phone: '919123456789',
    email: 'bob.w@example.com',
    totalVisits: 5,
    totalSpent: 3200,
    loyaltyPoints: 160,
    photo: 'https://picsum.photos/seed/customer2/200/200',
    creditBalance: 0,
  },
    {
    id: 3,
    name: 'Charlie Brown',
    phone: '918765432109',
    email: 'charlie.b@example.com',
    totalVisits: 25,
    totalSpent: 15600,
    loyaltyPoints: 780,
    photo: 'https://picsum.photos/seed/customer3/200/200',
    creditBalance: 0,
  },
];

export const INITIAL_SALES_HISTORY: Transaction[] = [];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp1',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'Supplies',
    description: 'Milk and Coffee Beans delivery',
    amount: 4500,
  },
  {
    id: 'exp2',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'Utilities',
    description: 'Electricity Bill',
    amount: 8000,
  },
  {
    id: 'exp3',
    date: new Date().toISOString(),
    category: 'Wages',
    description: 'Weekly staff payroll',
    amount: 25000,
  },
];

export const INITIAL_SETTINGS: Settings = {
  general: {
    cafeName: 'Cafe RMS Pro',
    currencySymbol: '₹',
  },
  theme: {
    primaryColor: 'sky',
  },
  billing: {
    taxes: [
      { id: 'cgst', name: 'CGST', rate: 0.09, enabled: true },
      { id: 'sgst', name: 'SGST', rate: 0.09, enabled: true },
    ],
    serviceCharge: 0.05, // 5%
    headerText: 'Thank you for your visit!',
    footerText: 'Please come again!',
    upiId: '',
    upiQrCodeImage: '',
  },
  features: {
    aiSpecialsEnabled: true,
    paymentMethods: {
      cash: true,
      card: true,
      upi: true,
      paytm: false,
    },
  },
};
