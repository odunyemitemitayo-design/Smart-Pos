
import React, { useState } from 'react';
import { PurchaseOrder } from '../types';
import { PackageCheck, Clock, FileText, ChevronDown, ChevronUp, CheckCircle, Search, Trash2 } from 'lucide-react';

interface PurchaseOrderListProps {
  orders: PurchaseOrder[];
  onReceiveOrder: (orderId: string) => void;
  onDeleteOrder: (orderId: string) => void;
}

export const PurchaseOrderList: React.FC<PurchaseOrderListProps> = ({ orders, onReceiveOrder, onDeleteOrder }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredOrders = orders.filter(o => 
    o.supplierName.toLowerCase().includes(filter.toLowerCase()) || 
    o.reference.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col">
       {/* Header */}
       <div className="flex items-center justify-between mb-6">
          <div>
             <h2 className="text-3xl font-bold text-slate-800">Purchase Orders</h2>
             <p className="text-slate-500 mt-1">Track pending shipments and stock history.</p>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search orders..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-100 text-sm"
            />
          </div>
       </div>

       {/* Orders List */}
       <div className="flex-1 overflow-y-auto space-y-4 pb-10">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-20 opacity-50">
                <FileText size={48} className="mx-auto mb-4 text-slate-300" />
                <p className="text-lg font-medium text-slate-500">No purchase orders found.</p>
            </div>
          ) : (
            filteredOrders.map(order => (
              <div key={order.id} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                 {/* Summary Row */}
                 <div 
                    onClick={() => toggleExpand(order.id)}
                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors group"
                 >
                    <div className="flex items-center gap-4">
                       <div className={`p-3 rounded-full ${order.status === 'Received' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>
                          {order.status === 'Received' ? <PackageCheck size={20} /> : <Clock size={20} />}
                       </div>
                       <div>
                          <h4 className="font-bold text-slate-800">{order.supplierName}</h4>
                          <p className="text-xs text-slate-500 flex items-center gap-2">
                             <span>{order.date}</span>
                             <span>•</span>
                             <span className="font-mono">{order.reference}</span>
                          </p>
                       </div>
                    </div>

                    <div className="flex items-center gap-6">
                       <div className="text-right">
                          <p className="text-sm font-medium text-slate-500">Total</p>
                          <p className="font-bold text-slate-800">${order.totalCost.toFixed(2)}</p>
                       </div>
                       <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${order.status === 'Received' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                          {order.status}
                       </div>
                       
                       <div className="flex items-center gap-2">
                          <button 
                             onClick={(e) => {
                                 e.stopPropagation();
                                 onDeleteOrder(order.id);
                             }}
                             className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                             title="Delete Order"
                          >
                             <Trash2 size={18} />
                          </button>
                          {expandedId === order.id ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                       </div>
                    </div>
                 </div>

                 {/* Expanded Details */}
                 {expandedId === order.id && (
                    <div className="bg-slate-50 border-t border-slate-100 p-6 animate-in slide-in-from-top-2">
                       <h5 className="font-bold text-slate-700 text-sm mb-3">Order Items</h5>
                       <table className="w-full text-sm text-left mb-6">
                          <thead className="text-xs text-slate-400 uppercase font-medium">
                             <tr>
                                <th className="pb-2">Product</th>
                                <th className="pb-2 text-right">Qty</th>
                                <th className="pb-2 text-right">Unit Cost</th>
                                <th className="pb-2 text-right">Expiry</th>
                                <th className="pb-2 text-right">Total</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                             {order.items.map((item, idx) => (
                                <tr key={idx}>
                                   <td className="py-2 text-slate-700 font-medium">{item.productName}</td>
                                   <td className="py-2 text-right text-slate-600">{item.quantity}</td>
                                   <td className="py-2 text-right text-slate-600">${item.costPrice.toFixed(2)}</td>
                                   <td className="py-2 text-right text-slate-500 text-xs">{item.expiryDate || '-'}</td>
                                   <td className="py-2 text-right text-slate-800 font-bold">${item.total.toFixed(2)}</td>
                                </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                 )}
              </div>
            ))
          )}
       </div>
    </div>
  );
};
