import React from 'react';
import type { Settings, ThemeColor, Tax, Table, SettingsViewProps } from '../types';
import { TableStatus } from '../types';

const SettingsCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700">
    <div className="p-4 border-b border-slate-700">
      <h2 className="text-xl font-bold text-white">{title}</h2>
    </div>
    <div className="p-4 space-y-4">
      {children}
    </div>
  </div>
);

const InputField: React.FC<{ label: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string; step?: string; }> = ({ label, value, onChange, type = "text", step }) => (
  <div>
    <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
    <input
      type={type}
      step={step}
      value={value}
      onChange={onChange}
      className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
    />
  </div>
);

const TextAreaField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; rows?: number; }> = ({ label, value, onChange, rows = 3 }) => (
  <div>
    <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
    <textarea
      value={value}
      onChange={onChange}
      rows={rows}
      className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
    />
  </div>
);

const Toggle: React.FC<{ label: string; enabled: boolean; onToggle: () => void }> = ({ label, enabled, onToggle }) => (
    <div className="flex items-center justify-between">
        <span className="text-slate-300">{label}</span>
        <button onClick={onToggle} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${enabled ? 'bg-sky-500' : 'bg-slate-600'}`}>
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    </div>
);

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSettingsChange, onResetData, tables, onTablesChange }) => {
    
  const updateSettings = (updates: Partial<Settings> | ((s: Settings) => Settings)) => {
    const newSettings = typeof updates === 'function' ? updates(settings) : { ...settings, ...updates };
    onSettingsChange(newSettings);
  };
  
  const handleThemeChange = (color: ThemeColor) => {
    updateSettings(prev => ({ ...prev, theme: { ...prev.theme, primaryColor: color } }));
  };

  const handleFeatureToggle = (feature: keyof Settings['features']['paymentMethods'] | 'aiSpecialsEnabled') => {
    updateSettings(prev => {
        const newFeatures = { ...prev.features };
        if (feature === 'aiSpecialsEnabled') {
            newFeatures.aiSpecialsEnabled = !newFeatures.aiSpecialsEnabled;
        } else {
            const paymentMethods = { ...newFeatures.paymentMethods };
            paymentMethods[feature] = !paymentMethods[feature];
            newFeatures.paymentMethods = paymentMethods;
        }
        return { ...prev, features: newFeatures };
    });
  };

  const handleBillingChange = <K extends keyof Settings['billing']>(key: K, value: Settings['billing'][K]) => {
    updateSettings(prev => ({
        ...prev,
        billing: {
            ...prev.billing,
            [key]: value,
        }
    }));
  };

  const handleTaxChange = (id: string, field: 'name' | 'rate', value: string) => {
    const newTaxes = settings.billing.taxes.map(tax => {
      if (tax.id === id) {
        if (field === 'rate') {
          return { ...tax, [field]: parseFloat(value) / 100 || 0 };
        }
        return { ...tax, [field]: value };
      }
      return tax;
    });
    handleBillingChange('taxes', newTaxes);
  };

  const handleTaxToggle = (id: string) => {
    const newTaxes = settings.billing.taxes.map(tax => 
      tax.id === id ? { ...tax, enabled: !tax.enabled } : tax
    );
    handleBillingChange('taxes', newTaxes);
  };

  const handleAddNewTax = () => {
    const newTax: Tax = {
      id: Date.now().toString(),
      name: 'New Tax',
      rate: 0,
      enabled: true,
    };
    handleBillingChange('taxes', [...settings.billing.taxes, newTax]);
  };

  const handleRemoveTax = (id: string) => {
    const newTaxes = settings.billing.taxes.filter(tax => tax.id !== id);
    handleBillingChange('taxes', newTaxes);
  };
  
  const handleQrCodeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleBillingChange('upiQrCodeImage', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveQrCode = () => {
    handleBillingChange('upiQrCodeImage', '');
  };

  const handleAddTable = () => {
    const newTable: Table = {
        id: tables.length > 0 ? Math.max(...tables.map(t => t.id)) + 1 : 1,
        name: `T${tables.length + 1}`,
        capacity: 2,
        status: TableStatus.Available,
    };
    onTablesChange([...tables, newTable]);
  };

  const handleRemoveTable = (tableId: number) => {
      const tableToRemove = tables.find(t => t.id === tableId);
      if (tableToRemove?.status === TableStatus.Occupied) {
          if (!window.confirm(`Table ${tableToRemove.name} is currently occupied. Deleting it will clear the order. Are you sure?`)) {
              return;
          }
      } else if (!window.confirm(`Are you sure you want to delete table ${tableToRemove?.name}?`)) {
          return;
      }
      onTablesChange(tables.filter(table => table.id !== tableId));
  };

  const handleTableChange = (tableId: number, field: 'name' | 'capacity', value: string) => {
      const newTables = tables.map(table => {
          if (table.id === tableId) {
              return {
                  ...table,
                  [field]: field === 'capacity' ? (parseInt(value, 10) || 0) : value
              };
          }
          return table;
      });
      onTablesChange(newTables);
  };


  const themeColors: { name: ThemeColor, class: string }[] = [
      { name: 'sky', class: 'bg-sky-500' },
      { name: 'indigo', class: 'bg-indigo-500' },
      { name: 'teal', class: 'bg-teal-500' },
      { name: 'rose', class: 'bg-rose-500' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Settings</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
            <SettingsCard title="General Settings">
                <InputField label="Cafe Name" value={settings.general.cafeName} onChange={(e) => updateSettings(s => ({...s, general: {...s.general, cafeName: e.target.value}}))} />
                <InputField label="Currency Symbol" value={settings.general.currencySymbol} onChange={(e) => updateSettings(s => ({...s, general: {...s.general, currencySymbol: e.target.value}}))} />
            </SettingsCard>
            <SettingsCard title="Appearance">
                 <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Primary Color</label>
                    <div className="flex space-x-3">
                        {themeColors.map(color => (
                            <button key={color.name} onClick={() => handleThemeChange(color.name)} className={`w-10 h-10 rounded-full ${color.class} ${settings.theme.primaryColor === color.name ? 'ring-2 ring-offset-2 ring-offset-slate-800 ring-white' : ''}`}></button>
                        ))}
                    </div>
                </div>
            </SettingsCard>
            <SettingsCard title="Table Management">
                <div className="space-y-2 max-h-72 overflow-y-auto pr-2">
                    {tables.sort((a,b) => a.id - b.id).map(table => (
                        <div key={table.id} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 bg-slate-700/50 rounded-md">
                            <input
                                type="text"
                                value={table.name}
                                onChange={(e) => handleTableChange(table.id, 'name', e.target.value)}
                                className="w-full sm:w-1/3 bg-slate-600 border border-slate-500 rounded-md px-2 py-1 text-white text-sm"
                                placeholder="Table Name"
                            />
                            <input
                                type="number"
                                value={table.capacity}
                                onChange={(e) => handleTableChange(table.id, 'capacity', e.target.value)}
                                className="w-full sm:w-1/4 bg-slate-600 border border-slate-500 rounded-md px-2 py-1 text-white text-sm"
                                placeholder="Capacity"
                            />
                            <div className="flex-1"></div>
                            <button onClick={() => handleRemoveTable(table.id)} className="text-red-400 hover:text-red-300 text-sm font-medium px-2 py-1 rounded-md sm:bg-transparent bg-red-500/10 w-full sm:w-auto text-center">
                                Remove
                            </button>
                        </div>
                    ))}
                </div>
                <button onClick={handleAddTable} className="w-full text-sm py-2 mt-2 bg-sky-600/50 text-sky-300 font-semibold rounded-lg hover:bg-sky-600/70 transition-colors">
                    + Add New Table
                </button>
            </SettingsCard>
             <SettingsCard title="Data Management">
                <p className="text-sm text-slate-400">Reset all tables, orders, history, and settings to their initial state.</p>
                <button onClick={onResetData} className="w-full py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors">
                    Reset Application Data
                </button>
            </SettingsCard>
        </div>
        <div className="space-y-6">
            <SettingsCard title="Billing & Tax">
                 <div className="space-y-4">
                    <label className="block text-sm font-medium text-slate-400">Taxes</label>
                    {settings.billing.taxes.map(tax => (
                        <div key={tax.id} className="flex items-center space-x-2 p-2 bg-slate-700/50 rounded-md">
                            <input type="text" value={tax.name} onChange={(e) => handleTaxChange(tax.id, 'name', e.target.value)} className="w-1/3 bg-slate-600 border border-slate-500 rounded-md px-2 py-1 text-white text-sm" placeholder="Tax Name"/>
                            <input type="number" value={tax.rate * 100} onChange={(e) => handleTaxChange(tax.id, 'rate', e.target.value)} className="w-1/4 bg-slate-600 border border-slate-500 rounded-md px-2 py-1 text-white text-sm" placeholder="Rate %"/>
                            <div className="flex-1 flex items-center justify-center">
                                <Toggle label="" enabled={tax.enabled} onToggle={() => handleTaxToggle(tax.id)} />
                            </div>
                            <button onClick={() => handleRemoveTax(tax.id)} className="text-red-400 hover:text-red-300 text-sm font-medium">Remove</button>
                        </div>
                    ))}
                    <button onClick={handleAddNewTax} className="w-full text-sm py-2 bg-sky-600/50 text-sky-300 font-semibold rounded-lg hover:bg-sky-600/70 transition-colors">
                        + Add New Tax
                    </button>
                 </div>
                 <hr className="border-slate-700" />
                 <InputField 
                    label="Service Charge (%)" 
                    type="number" 
                    value={settings.billing.serviceCharge * 100} 
                    onChange={(e) => {
                        const value = parseFloat(e.target.value) || 0;
                        handleBillingChange('serviceCharge', value / 100);
                    }}
                 />
                 <TextAreaField
                    label="Bill Header Text"
                    value={settings.billing.headerText}
                    onChange={(e) => handleBillingChange('headerText', e.target.value)}
                 />
                 <TextAreaField
                    label="Bill Footer Text"
                    value={settings.billing.footerText}
                    onChange={(e) => handleBillingChange('footerText', e.target.value)}
                 />
                 <hr className="border-slate-700" />
                 <div className="space-y-4">
                    <h3 className="text-md font-semibold text-slate-300 pt-2">UPI Payments</h3>
                    <InputField
                        label="UPI ID"
                        value={settings.billing.upiId}
                        onChange={(e) => handleBillingChange('upiId', e.target.value)}
                    />
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">UPI QR Code Image</label>
                        {settings.billing.upiQrCodeImage ? (
                            <div className="flex items-center space-x-4">
                                <img src={settings.billing.upiQrCodeImage} alt="UPI QR Code" className="w-24 h-24 rounded-md bg-white p-1" />
                                <button
                                    onClick={handleRemoveQrCode}
                                    className="px-3 py-1 bg-red-600/50 text-red-300 text-xs font-semibold rounded-md hover:bg-red-600/70 transition"
                                >
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <input
                                type="file"
                                accept="image/png, image/jpeg, image/webp"
                                onChange={handleQrCodeUpload}
                                className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                            />
                        )}
                    </div>
                 </div>
            </SettingsCard>

            <SettingsCard title="Feature Toggles">
                <Toggle label="Enable AI Chef's Specials" enabled={settings.features.aiSpecialsEnabled} onToggle={() => handleFeatureToggle('aiSpecialsEnabled')} />
                 <hr className="border-slate-700" />
                <h3 className="text-md font-semibold text-slate-300">Payment Methods</h3>
                <Toggle label="Cash" enabled={settings.features.paymentMethods.cash} onToggle={() => handleFeatureToggle('cash')} />
                <Toggle label="Card" enabled={settings.features.paymentMethods.card} onToggle={() => handleFeatureToggle('card')} />
                <Toggle label="UPI" enabled={settings.features.paymentMethods.upi} onToggle={() => handleFeatureToggle('upi')} />
                <Toggle label="Paytm" enabled={settings.features.paymentMethods.paytm} onToggle={() => handleFeatureToggle('paytm')} />
            </SettingsCard>
        </div>
      </div>
    </div>
  );
};