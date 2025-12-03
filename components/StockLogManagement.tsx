
import React, { useState } from 'react';
import { StockEntry, Product, Warehouse, WarehouseData } from '../types';
import { ClipboardList, Plus, Trash2, Search, ArrowUpRight, ArrowDownRight, Package, Pencil } from 'lucide-react';

interface StockLogManagementProps {
  entries: StockEntry[];
  products: Product[];
  warehouses?: WarehouseData[]; // New prop
  onAddEntry: (entry: Partial<StockEntry>) => void;
  onUpdateEntry: (id: string, entry: Partial<StockEntry>) => void;
  onDeleteEntry: (id: string) => void;
  onBack: () => void;
}

export const StockLogManagement: React.FC<StockLogManagementProps> = ({ 
  entries, 
  products,
  warehouses = [],
  onAddEntry, 
  onUpdateEntry,
  onDeleteEntry,
  onBack 
}) => {
  const [viewState, setViewState] = useState<'list' | 'form'>('list');
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    itemId: '',
    quantity: 0,
    costPrice: 0,
    expiryDate: '',
    warehouseId: '1' 
  });

  const filteredEntries = entries.filter(e => 
    e.itemName.toLowerCase().includes(filter.toLowerCase()) || 
    (e.purchaseId && e.purchaseId.includes(filter))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.id === formData.itemId);
    
    if (product) {
        if (editingId) {
            onUpdateEntry(editingId, {
                ...formData,
                itemName: product.name
            });
        } else {
            onAddEntry({
                ...formData,
                itemName: product.name
            });
        }
        
        setViewState('list');
        resetForm();
    }
  };

  const resetForm = () => {
    setFormData({ itemId: '', quantity: 0, costPrice: 0, expiryDate: '', warehouseId: warehouses.length > 0 ? warehouses[0].id : '1' });
    setEditingId(null);
  };

  const handleEdit = (entry: StockEntry) => {
      setFormData({
          itemId: entry.itemId,
          quantity: entry.quantity,
          costPrice: entry.costPrice,
          expiryDate: entry.expiryDate || '',
          warehouseId: entry.warehouseId || '1'
      });
      setEditingId(entry.id);
      setViewState('form');
  };

  const handleProductSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const pid = e.target.value;
      const product = products.find(p => p.id === pid);
      setFormData(prev => ({
          ...prev,
          itemId: pid,
          costPrice: product?.costPrice || 0
      }));
  }

  if (viewState === 'form') {
      return (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-2xl mx-auto m-8 overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <Package className="text-primary-600" />
                    {editingId ? 'Edit Stock Adjustment' : 'Manual Stock Adjustment'}
                </h2>
                <button onClick={() => { setViewState('list'); resetForm(); }} className="text-slate-500 hover:text-slate-700 font-medium">Cancel</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg text-amber-800 text-sm mb-4">
                    <strong>Note:</strong> Adding a positive quantity increases stock. Adding a negative quantity decreases stock. Editing past entries recalculates current inventory.
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Select Product</label>
                    <select 
                        required
                        value={formData.itemId}
                        onChange={handleProductSelect}
                        disabled={!!editingId} // Lock product selection on edit to avoid complex swap logic
                        className={`w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none bg-white ${editingId ? 'opacity-70 bg-slate-100' : ''}`}
                    >
                        <option value="">-- Choose Item --</option>
                        {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name} (Cur: {p.stock})</option>
                        ))}
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Quantity Adjustment</label>
                        <input 
                            required 
                            type="number" 
                            value={formData.quantity} 
                            onChange={e => setFormData({...formData, quantity: parseInt(e.target.value)})}
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none" 
                            placeholder="+10 or -5"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Unit Cost ($)</label>
                        <input 
                            type="number" 
                            step="0.01"
                            value={formData.costPrice} 
                            onChange={e => setFormData({...formData, costPrice: parseFloat(e.target.value)})}
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none" 
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Warehouse</label>
                         <select 
                            value={formData.warehouseId}
                            onChange={e => setFormData({...formData, warehouseId: e.target.value})}
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none bg-white"
                        >
                            {warehouses.map(w => (
                                <option key={w.id} value={w.id}>{w.name}</option>
                            ))}
                            {warehouses.length === 0 && <option value="1">Main Warehouse (Default)</option>}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Expiration Date (Optional)</label>
                        <input 
                            type="date" 
                            value={formData.expiryDate} 
                            onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none" 
                        />
                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <button type="submit" className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-lg shadow-primary-500/20">
                        {editingId ? 'Update Adjustment' : 'Save Adjustment'}
                    </button>
                </div>
            </form>
        </div>
      );
  }

  return (
    <div className="h-full flex flex-col bg-slate-50">
       <div className="flex items-center justify-between px-8 pt-8 pb-4">
          <div>
             <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
                <ClipboardList className="text-primary-600" />
                Stock Logs
             </h2>
             <p className="text-slate-500 mt-1">View history of all stock entries and adjustments.</p>
          </div>
          <div className="flex gap-2">
             <button 
                onClick={onBack}
                className="text-slate-500 hover:text-slate-700 font-medium px-4 py-2 hover:bg-slate-200/50 rounded-lg transition-colors"
             >
                Close
             </button>
             <button 
                onClick={() => { resetForm(); setViewState('form'); }}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-primary-500/20"
             >
                <Plus size={18} />
                Manual Adjustment
             </button>
          </div>
       </div>

       <div className="px-8 mb-4">
         <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search logs by item name..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-200 focus:border-primary-500 outline-none shadow-sm"
            />
         </div>
       </div>

       <div className="flex-1 overflow-y-auto px-8 pb-8">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
             <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase font-bold border-b border-slate-100">
                   <tr>
                      <th className="px-6 py-4">Date / Time</th>
                      <th className="px-6 py-4">Item</th>
                      <th className="px-6 py-4">Location</th>
                      <th className="px-6 py-4 text-center">Type</th>
                      <th className="px-6 py-4 text-right">Qty Change</th>
                      <th className="px-6 py-4 text-right">Cost</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                   {filteredEntries.map(entry => (
                      <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                         <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                            {new Date(entry.date).toLocaleString()}
                         </td>
                         <td className="px-6 py-4 font-medium text-slate-800">
                            {entry.itemName}
                            {entry.purchaseId && <span className="block text-[10px] text-blue-500">PO: {entry.purchaseId}</span>}
                         </td>
                         <td className="px-6 py-4 text-slate-600">
                            {entry.warehouseName || 'Unknown'}
                         </td>
                         <td className="px-6 py-4 text-center">
                            {entry.quantity > 0 ? (
                                <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-xs font-bold">
                                    <ArrowUpRight size={12} /> Stock In
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-700 px-2 py-1 rounded-full text-xs font-bold">
                                    <ArrowDownRight size={12} /> Adjustment
                                </span>
                            )}
                         </td>
                         <td className="px-6 py-4 text-right font-bold text-slate-700">
                            {entry.quantity > 0 ? `+${entry.quantity}` : entry.quantity}
                         </td>
                         <td className="px-6 py-4 text-right text-slate-500">
                            ${entry.costPrice?.toFixed(2)}
                         </td>
                         <td className="px-6 py-4 text-right">
                             <div className="flex items-center justify-end gap-2">
                                <button
                                    onClick={() => handleEdit(entry)}
                                    className="text-slate-400 hover:text-primary-600 transition-colors p-2 hover:bg-primary-50 rounded-lg"
                                    title="Edit Entry"
                                >
                                    <Pencil size={16} />
                                </button>
                                <button 
                                    onClick={() => {
                                        if(window.confirm('Deleting this entry will REVERT the stock quantity on the item. Continue?')) {
                                            onDeleteEntry(entry.id);
                                        }
                                    }}
                                    className="text-slate-400 hover:text-red-600 transition-colors p-2 hover:bg-red-50 rounded-lg"
                                    title="Delete Entry (Revert Stock)"
                                >
                                    <Trash2 size={16} />
                                </button>
                             </div>
                         </td>
                      </tr>
                   ))}
                   {filteredEntries.length === 0 && (
                      <tr>
                         <td colSpan={7} className="py-20 text-center text-slate-400">
                            No stock logs found.
                         </td>
                      </tr>
                   )}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );
};
