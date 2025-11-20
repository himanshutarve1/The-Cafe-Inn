import React from 'react';
import type { StaffMember, StaffViewProps, Permissions } from '../types';

const PermissionTag: React.FC<{ label: string, enabled: boolean }> = ({ label, enabled }) => (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${enabled ? 'bg-green-500/20 text-green-300' : 'bg-slate-600/50 text-slate-400'}`}>
        {label}
    </span>
);

const StaffCard: React.FC<{ 
  staff: StaffMember; 
  onEdit: () => void;
  onDelete: () => void;
}> = ({ staff, onEdit, onDelete }) => (
  <div className="bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 hover:border-sky-500 transition-all duration-300 flex flex-col">
    <div className="p-4 flex-grow flex flex-col">
      <div className="flex items-start space-x-4">
        <img className="w-20 h-20 rounded-full object-cover" src={staff.photo} alt={staff.name} />
        <div className="flex-1">
          <h3 className="text-lg font-bold text-white">{staff.name}</h3>
          <p className="text-sm text-sky-400">{staff.designation}</p>
          <p className="text-sm text-slate-300 mt-1">Salary: ₹{staff.salary.toLocaleString()}</p>
        </div>
      </div>
      
      <div className="mt-4">
        <h4 className="text-sm font-semibold text-slate-400 mb-2">Permissions:</h4>
        <div className="flex flex-wrap gap-2">
            {Object.keys(staff.permissions).map(key => (
                <PermissionTag key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} enabled={staff.permissions[key as keyof Permissions]} />
            ))}
        </div>
      </div>

      <div className="mt-auto pt-4 flex justify-end space-x-3">
         <button onClick={onEdit} className="text-sm font-semibold text-sky-400 hover:text-sky-300 transition px-3 py-1 rounded-md hover:bg-slate-700">EDIT</button>
         <button onClick={onDelete} className="text-sm font-semibold text-red-400 hover:text-red-300 transition px-3 py-1 rounded-md hover:bg-slate-700">DELETE</button>
      </div>
    </div>
  </div>
);


export const StaffView: React.FC<StaffViewProps> = ({ staffMembers, onAddStaff, onEditStaff, onDeleteStaff }) => {
  return (
    <div>
      <div className="flex flex-wrap gap-y-4 justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Staff Management</h1>
        <button onClick={onAddStaff} className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75 transition-colors">
          + Add New Staff
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {staffMembers.map((staff) => (
          <StaffCard 
            key={staff.id} 
            staff={staff} 
            onEdit={() => onEditStaff(staff)}
            onDelete={() => onDeleteStaff(staff.id)}
          />
        ))}
      </div>
    </div>
  );
};