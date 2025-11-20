
import React, { useState, useEffect } from 'react';
import type { StaffMember, StaffModalProps, Permissions } from '../types';
import { CloseIcon } from './icons';

const Toggle: React.FC<{ label: string; enabled: boolean; onToggle: () => void }> = ({ label, enabled, onToggle }) => (
    <div className="flex items-center justify-between bg-slate-700/50 p-3 rounded-md">
        <span className="text-slate-300 capitalize">{label}</span>
        <button type="button" onClick={onToggle} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${enabled ? 'bg-sky-500' : 'bg-slate-600'}`}>
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    </div>
);

export const StaffModal: React.FC<StaffModalProps> = ({ isOpen, onClose, onSave, staffToEdit, currencySymbol }) => {
  const getInitialState = (): Omit<StaffMember, 'id'> => ({
    name: '',
    designation: '',
    salary: 0,
    photo: `https://picsum.photos/seed/person${Date.now()}/200/200`,
    username: '',
    password: '',
    permissions: {
        dashboard: false,
        tables: false,
        menu: false,
        inventory: false,
        reports: false,
        settings: false,
        staff: false,
        customers: false,
        expenses: false,
    }
  });

  const [staffData, setStaffData] = useState(getInitialState());

  useEffect(() => {
    if (staffToEdit) {
      setStaffData(staffToEdit);
    } else {
      setStaffData(getInitialState());
    }
  }, [staffToEdit, isOpen]);

  if (!isOpen) return null;
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setStaffData(prev => ({ ...prev, [name]: name === 'salary' ? parseFloat(value) || 0 : value }));
  };

  const handlePermissionToggle = (permission: keyof Permissions) => {
    setStaffData(prev => ({
        ...prev,
        permissions: {
            ...prev.permissions,
            [permission]: !prev.permissions[permission],
        }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffData.name.trim() || !staffData.designation.trim() || !staffData.username.trim()) {
        alert("Please provide a valid name, designation, and username.");
        return;
    }
     if (!staffToEdit && !staffData.password.trim()) {
        alert("Password is required for new staff members.");
        return;
    }
    onSave({ ...staffData, id: staffToEdit?.id || 0 });
  };
  
  const permissionKeys = Object.keys(staffData.permissions) as (keyof Permissions)[];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden border border-slate-700">
        <header className="p-4 flex justify-between items-center border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">{staffToEdit ? 'Edit Staff Member' : 'Add New Staff Member'}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-6 h-6 text-slate-400"/></button>
        </header>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <h3 className="text-md font-semibold text-slate-300 mb-2 mt-2">Personal Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-400 mb-1">Full Name</label>
                <input type="text" id="name" name="name" value={staffData.name} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
              </div>
              <div>
                <label htmlFor="designation" className="block text-sm font-medium text-slate-400 mb-1">Designation</label>
                <input type="text" id="designation" name="designation" value={staffData.designation} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
              </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="salary" className="block text-sm font-medium text-slate-400 mb-1">Salary ({currencySymbol})</label>
              <input type="number" id="salary" name="salary" value={staffData.salary} onChange={handleChange} min="0" required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
            </div>
             <div>
                <label htmlFor="photo" className="block text-sm font-medium text-slate-400 mb-1">Photo URL</label>
                <input type="text" id="photo" name="photo" value={staffData.photo} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
             </div>
          </div>

          <hr className="border-slate-700" />
          <h3 className="text-md font-semibold text-slate-300 mb-2 mt-2">Login Credentials</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-slate-400 mb-1">Username</label>
                <input type="text" id="username" name="username" value={staffData.username} onChange={handleChange} required className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-400 mb-1">Password</label>
                <input type="password" id="password" name="password" value={staffData.password} onChange={handleChange} placeholder={staffToEdit ? "Leave blank to keep unchanged" : ""} className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500" />
              </div>
          </div>

          <hr className="border-slate-700" />
          <h3 className="text-md font-semibold text-slate-300 mb-2 mt-2">Permissions</h3>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {permissionKeys.map(key => (
                   <Toggle key={key} label={key} enabled={staffData.permissions[key]} onToggle={() => handlePermissionToggle(key)} />
                ))}
            </div>


          <div className="pt-4 flex justify-end space-x-3">
             <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition">Cancel</button>
             <button type="submit" className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition">Save Staff Member</button>
          </div>
        </form>
      </div>
    </div>
  );
};