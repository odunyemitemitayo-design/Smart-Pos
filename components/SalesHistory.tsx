
import React, { useState } from 'react';
import { Sale } from '../types';
import { FileText, ChevronDown, ChevronUp, Search, Calendar, CreditCard, DollarSign } from 'lucide-react';

interface SalesHistoryProps {
  sales: Sale[];
  onBack: () => void;
}

export const SalesHistory: React.FC<SalesHistoryProps> = ({ sales, onBack }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredSales = sales.filter(s => 
    s.id.toLowerCase().includes(filter.toLowerCase()) || 
    s.items.some(i => i.name.toLowerCase().includes(filter.toLowerCase()))
  );

  const totalRevenue = sales.reduce((acc, s) => acc + s.totalAmount, 0);

  return (
    <div className="h-full flex flex-col bg-slate-50">
       {/* Header */}
       <div className="px-8 pt-8 pb-4 flex items-center justify-between">
          <div>
             <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
                <FileText className="text-primary-600" />
                Sales History
             </h2>
             <p className="text-slate-500 mt-1">View transaction logs and daily revenue.</p>
          </div>
          <button 
             onClick={onBack}
             className="text-slate-500 hover:text-slate-700 font-medium px-4 py-2 hover:bg-slate-200/50 rounded-lg transition-colors"
          >
             Close
          </button>
       </div>

       {/* Stats Bar */}
       <div className="px-8 pb-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-8">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                   <DollarSign size={20} />
                </div>
                <div>
                   <p className="text-xs font-bold text-slate-400 uppercase">Total Revenue</p>
                   <p className="text-xl font-bold text-slate-800">${totalRevenue.toFixed(2)}</p>
                </div>
             </div>
             <div className="w-px h-10 bg-slate-100"></div>
             <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                   <FileText size={20} />
                </div>
                <div>
                   <p className="text-xs font-bold text-slate-400 uppercase">Transactions</p>
                   <p className="text-xl font-bold text-slate-800">{sales.length}</p>
                </div>
             </div>
          </div>
       </div>

       {/* Search */}
       <div className="px-8 mb-4">
         <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search by Receipt ID or Product..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-200 focus:border-primary-500 outline-none shadow-sm"
            />
         </div>
       </div>

       {/* List */}
       <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-4">
          {filteredSales.length === 0 ? (
            <div className="text-center py-20 opacity-50">
                <FileText size={48} className="mx-auto mb-4 text-slate-300" />
                <p className="text-lg font-medium text-slate-500">No sales records found.</p>
            </div>
          ) : (
            filteredSales.map(sale => (
              <div key={sale.id} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                 {/* Summary Row */}
                 <div 
                    onClick={() => toggleExpand(sale.id)}
                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                 >
                    <div className="flex items-center gap-4">
                       <div className="p-3 bg-slate-100 text-slate-600 rounded-full">
                          <FileText size={20} />
                       </div>
                       <div>
                          <h4 className="font-bold text-slate-800">{sale.id}</h4>
                          <p className="text-xs text-slate-500 flex items-center gap-2">
                             <Calendar size={12} />
                             <span>{sale.date}</span>
                             <span>•</span>
                             <CreditCard size={12} />
                             <span>{sale.paymentMethod}</span>
                          </p>
                       </div>
                    </div>

                    <div className="flex items-center gap-6">
                       <div className="text-right">
                          <p className="text-lg font-bold text-slate-800">${sale.totalAmount.toFixed(2)}</p>
                          <p className="text-xs text-slate-500">{sale.items.length} Items</p>
                       </div>
                       {expandedId === sale.id ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                    </div>
                 </div>

                 {/* Expanded Details */}
                 {expandedId === sale.id && (
                    <div className="bg-slate-50 border-t border-slate-100 p-6 animate-in slide-in-from-top-2">
                       <table className="w-full text-sm text-left">
                          <thead className="text-xs text-slate-400 uppercase font-medium">
                             <tr>
                                <th className="pb-2">Product</th>
                                <th className="pb-2 text-right">Qty</th>
                                <th className="pb-2 text-right">Price</th>
                                <th className="pb-2 text-right">Total</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                             {sale.items.map((item, idx) => (
                                <tr key={idx}>
                                   <td className="py-2 text-slate-700 font-medium">{item.name}</td>
                                   <td className="py-2 text-right text-slate-600">{item.quantity}</td>
                                   <td className="py-2 text-right text-slate-600">${item.price.toFixed(2)}</td>
                                   <td className="py-2 text-right text-slate-800 font-bold">${item.total.toFixed(2)}</td>
                                </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                 )}
              </div>
            )).reverse()
          )}
       </div>
    </div>
  );
};
