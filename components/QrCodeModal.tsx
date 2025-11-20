
import React from 'react';
import type { QrCodeModalProps } from '../types';
import { CloseIcon } from './icons';

export const QrCodeModal: React.FC<QrCodeModalProps> = ({ isOpen, onClose, table, cafeName }) => {
  if (!isOpen || !table) return null;

  // Explicitly construct the URL to point to index.html to ensure it works on all static servers.
  const path = window.location.pathname;
  const directory = path.substring(0, path.lastIndexOf('/') + 1);
  const menuUrl = `${window.location.origin}${directory}index.html?view=qr-menu&tableId=${table.id}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(menuUrl)}`;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Print QR Code</title>
            <style>
              @media print {
                body {
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  height: 100vh;
                  margin: 0;
                  font-family: sans-serif;
                }
                .print-content {
                  text-align: center;
                  border: 2px dashed #333;
                  padding: 40px;
                  border-radius: 15px;
                }
                h1, h2 { margin: 0; }
                img { margin-top: 20px; }
              }
            </style>
          </head>
          <body>
            <div class="print-content">
              <h1>${cafeName}</h1>
              <h2>Table: ${table.name}</h2>
              <img src="${qrCodeUrl}" alt="QR Code for Table ${table.name}" />
              <p>Scan to view our menu</p>
            </div>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                }
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm flex flex-col overflow-hidden border border-slate-700">
        <header className="p-4 flex justify-between items-center border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">QR Menu for {table.name}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700">
            <CloseIcon className="w-6 h-6 text-slate-400"/>
          </button>
        </header>
        <div className="p-6 flex flex-col items-center">
            <p className="text-slate-400 mb-4 text-center">
                Customers at Table <span className="font-bold text-white">{table.name}</span> can scan this code to view the menu.
            </p>
            <div className="bg-white p-4 rounded-lg">
                <img src={qrCodeUrl} alt={`QR Code for Table ${table.name}`} width="250" height="250" />
            </div>
            <p className="text-xs text-slate-500 mt-4 text-center break-all">URL: {menuUrl}</p>
        </div>
        <div className="p-4 bg-slate-800/50 border-t border-slate-700 flex justify-end space-x-3">
             <button onClick={onClose} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition">
                 Close
             </button>
             <button onClick={handlePrint} className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition">
                 Print
             </button>
        </div>
      </div>
    </div>
  );
};
