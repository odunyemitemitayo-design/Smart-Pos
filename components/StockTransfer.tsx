
import React, { useState } from 'react';
import { Product, Warehouse, StockTransfer, WarehouseData } from '../types';
import { ArrowRightLeft, Building2, Search, History, ArrowRight, Package } from 'lucide-react';

interface StockTransferProps {
  products: Product[];
  transfers: StockTransfer[];
  warehouses?: WarehouseData[]; // New prop
  onTransfer: (transfer: StockTransfer) => void;
  onBack: () => void;
}

export const StockTransferComponent: React.FC<StockTransferProps> = ({ products, transfers, warehouses = [], onTransfer, onBack }) => {
  const [formData, setFormData] = useState({
    sourceWarehouse: warehouses.length > 0 ? warehouses[0].name as any : Warehouse.BACK_ROOM,
    destinationWarehouse: warehouses.length > 0 ? warehouses[0].name as any : Warehouse.MAIN_STORE,
    productId: '',
    quantity: 1,
    reason: ''
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.barcode?.includes(searchQuery)
  );

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setFormData(prev => ({ ...prev, productId: product.id }));
    setSearchQuery('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const newTransfer: StockTransfer = {
      id: 'TRF-' + Date.now().toString().slice(-6),
      date: new Date().toISOString().split('T')[0],
      sourceWarehouse: formData.sourceWarehouse,
      destinationWarehouse: formData.destinationWarehouse,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      quantity: formData.quantity,
      reason: formData.reason || 'Restocking',
      user: 'Manager'
    };

    onTransfer(newTransfer);
    
    // Reset form but keep warehouses
    setFormData(prev => ({ ...prev, quantity: 1, reason: '', productId: '' }));
    setSelectedProduct(null);
  };

  return (
    <div className="h-full bg-slate-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-8 pt-8">
        <div>
           <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
              <ArrowRightLeft className="text-primary-600" />
              Stock Transfers
           </h2>
           <p className="text-slate-500 mt-1">Move inventory between warehouses and store front.</p>
        </div>
        <button 
           onClick={onBack}
           className="text-slate-500 hover:text-slate-700 font-medium px-4 py-2 hover:bg-slate-200/50 rounded-lg transition-colors"
        >
           Close
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Section */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
               <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Package size={20} className="text-slate-400" />
                  New Transfer
               </h3>
               
               <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-2 gap-4 relative">
                     <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">From</label>
                        <select 
                           className="w-full bg-transparent font-bold text-slate-700 text-sm outline-none"
                           value={formData.sourceWarehouse}
                           onChange={e => setFormData({...formData, sourceWarehouse: e.target.value as Warehouse})}
                        >
                           {warehouses.length > 0 ? (
                               warehouses.map(w => <option key={w.id} value={w.name}>{w.name}</option>)
                           ) : (
                               Object.values(Warehouse).map(w => <option key={w} value={w}>{w}</option>)
                           )}
                        </select>
                     </div>
                     
                     <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-1.5 rounded-full shadow-sm border border-slate-200 z-10 text-slate-400">
                        <ArrowRight size={14} />
                     </div>

                     <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">To</label>
                        <select 
                           className="w-full bg-transparent font-bold text-slate-700 text-sm outline-none"
                           value={formData.destinationWarehouse}
                           onChange={e => setFormData({...formData, destinationWarehouse: e.target.value as Warehouse})}
                        >
                           {warehouses.length > 0 ? (
                               warehouses.map(w => <option key={w.id} value={w.name}>{w.name}</option>)
                           ) : (
                               Object.values(Warehouse).map(w => <option key={w} value={w}>{w}</option>)
                           )}
                        </select>
                     </div>
                  </div>

                  {/* Product Search */}
                  <div>
                     <label className="block text-sm font-semibold text-slate-700 mb-2">Select Product</label>
                     {!selectedProduct ? (
                        <div className="relative group">
                           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                           <input 
                              type="text" 
                              placeholder="Search by name or barcode..." 
                              value={searchQuery}
                              onChange={e => setSearchQuery(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                           />
                           {searchQuery && (
                              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 max-h-60 overflow-y-auto z-20">
                                 {filteredProducts.map(p => (
                                    <div 
                                       key={p.id} 
                                       onClick={() => handleSelectProduct(p)}
                                       className="p-3 hover:bg-slate-50 cursor-pointer flex items-center gap-3 border-b border-slate-50 last:border-0"
                                    >
                                       <img src={p.image} className="w-8 h-8 rounded bg-slate-200 object-cover" alt="" />
                                       <div className="flex-1 min-w-0">
                                          <p className="text-sm font-bold text-slate-700 truncate">{p.name}</p>
                                          <p className="text-xs text-slate-500">Global Stock: {p.stock || 0}</p>
                                       </div>
                                    </div>
                                 ))}
                              </div>
                           )}
                        </div>
                     ) : (
                        <div className="flex items-center justify-between p-3 bg-primary-50 border border-primary-100 rounded-xl">
                           <div className="flex items-center gap-3">
                              <img src={selectedProduct.image} className="w-10 h-10 rounded bg-white object-cover" alt="" />
                              <div>
                                 <p className="font-bold text-primary-900 text-sm">{selectedProduct.name}</p>
                                 <p className="text-xs text-primary-700">Stock: {selectedProduct.stock || 0}</p>
                              </div>
                           </div>
                           <button 
                              type="button"
                              onClick={() => setSelectedProduct(null)} 
                              className="text-xs font-bold text-primary-600 hover:underline"
                           >
                              Change
                           </button>
                        </div>
                     )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Quantity</label>
                        <input 
                           type="number" 
                           min="1"
                           value={formData.quantity}
                           onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                           className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-500 outline-none"
                        />
                     </div>
                     <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Reason</label>
                        <input 
                           type="text" 
                           placeholder="e.g. Daily Restock"
                           value={formData.reason}
                           onChange={e => setFormData({...formData, reason: e.target.value})}
                           className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-500 outline-none"
                        />
                     </div>
                  </div>

                  <button 
                     type="submit"
                     disabled={!selectedProduct}
                     className="w-full bg-slate-800 hover:bg-slate-900 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                     <ArrowRightLeft size={18} />
                     Confirm Transfer
                  </button>
               </form>
            </div>
          </div>

          {/* History Section */}
          <div className="lg:col-span-7">
             <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                   <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <History size={20} className="text-slate-400" />
                      Recent Activity
                   </h3>
                   <span className="text-xs font-bold bg-white border border-slate-200 px-2 py-1 rounded-full text-slate-500">
                      {transfers.length} Transfers
                   </span>
                </div>
                
                <div className="flex-1 overflow-y-auto">
                   <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-400 uppercase bg-white sticky top-0 z-10">
                         <tr className="border-b border-slate-100">
                            <th className="px-6 py-3 font-medium">Date</th>
                            <th className="px-6 py-3 font-medium">Product</th>
                            <th className="px-6 py-3 font-medium">Route</th>
                            <th className="px-6 py-3 font-medium text-right">Qty</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                         {transfers.map(t => (
                            <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                               <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                                  <div className="font-mono text-xs mb-0.5">{t.date}</div>
                                  <div className="text-[10px] text-slate-300">{t.id}</div>
                               </td>
                               <td className="px-6 py-4">
                                  <p className="font-bold text-slate-700">{t.productName}</p>
                                  <p className="text-xs text-slate-400 italic">{t.reason}</p>
                               </td>
                               <td className="px-6 py-4">
                                  <div className="flex flex-col gap-1 text-xs">
                                     <span className="flex items-center gap-1.5 text-slate-500">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                        {t.sourceWarehouse}
                                     </span>
                                     <span className="flex items-center gap-1.5 text-slate-800 font-medium">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                        {t.destinationWarehouse}
                                     </span>
                                  </div>
                               </td>
                               <td className="px-6 py-4 text-right">
                                  <span className="font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded-md">
                                     {t.quantity}
                                  </span>
                               </td>
                            </tr>
                         )).reverse()}
                         {transfers.length === 0 && (
                            <tr>
                               <td colSpan={4} className="py-20 text-center text-slate-400">
                                  No transfer history recorded.
                               </td>
                            </tr>
                         )}
                      </tbody>
                   </table>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};
