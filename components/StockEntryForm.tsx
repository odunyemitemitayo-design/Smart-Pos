
import React, { useState, useEffect } from 'react';
import { Product, Warehouse, Supplier, PurchaseOrderItem, PurchaseOrder, WarehouseData } from '../types';
import { Search, Package, Truck, Save, Plus, Trash2, ShoppingCart, Calendar } from 'lucide-react';

interface StockEntryFormProps {
  products: Product[];
  suppliers: Supplier[];
  warehouses?: WarehouseData[]; // New prop
  initialProductId?: string;
  onSave: (order: PurchaseOrder) => void;
  onCancel: () => void;
}

export const StockEntryForm: React.FC<StockEntryFormProps> = ({ products, suppliers, warehouses = [], initialProductId, onSave, onCancel }) => {
  // Global PO State
  const [poDetails, setPoDetails] = useState({
    warehouseId: warehouses.length > 0 ? warehouses[0].id : '1', // Default to first available ID
    supplierId: '',
    supplierName: '',
    supplierRef: '',
    reference: 'PO-' + Math.floor(Date.now() / 1000).toString(16).toUpperCase(),
    date: new Date().toISOString().split('T')[0]
  });

  const [orderItems, setOrderItems] = useState<PurchaseOrderItem[]>([]);

  // Product Selection State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Current Item Entry State
  const [currentItem, setCurrentItem] = useState({
    quantity: 0,
    costPrice: 0,
    expiryDate: ''
  });

  // Handle Initial Product
  useEffect(() => {
    if (initialProductId) {
      const p = products.find(p => p.id === initialProductId);
      if (p) handleSelectProduct(p);
    }
  }, [initialProductId, products]);

  // When product is selected, pre-fill details from product or supplier defaults
  useEffect(() => {
    if (selectedProduct) {
      setCurrentItem({
        quantity: 1,
        costPrice: selectedProduct.costPrice || 0,
        expiryDate: selectedProduct.expiryDate || ''
      });
      // If no supplier selected yet for the PO, try to set it from the product
      if (!poDetails.supplierId && selectedProduct.supplierId) {
          const sup = suppliers.find(s => s.id === selectedProduct.supplierId);
          if (sup) {
              setPoDetails(prev => ({
                  ...prev,
                  supplierId: sup.id,
                  supplierName: sup.name
              }));
          }
      }
    }
  }, [selectedProduct]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.barcode?.includes(searchQuery)
  );

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setSearchQuery('');
  };

  const addItemToOrder = () => {
    if (!selectedProduct || currentItem.quantity <= 0) return;

    const newItem: PurchaseOrderItem = {
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        quantity: currentItem.quantity,
        costPrice: currentItem.costPrice,
        total: currentItem.quantity * currentItem.costPrice,
        expiryDate: currentItem.expiryDate
    };

    setOrderItems(prev => [...prev, newItem]);
    setSelectedProduct(null); // Reset selection
    setCurrentItem({ quantity: 0, costPrice: 0, expiryDate: '' });
  };

  const removeItem = (idx: number) => {
      setOrderItems(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveOrder = () => {
    if (orderItems.length === 0) return;

    // We attach the warehouseId so parent can use it, even if PurchaseOrder type relies on enum for now
    // In a full refactor, PurchaseOrder.warehouse would be string
    const order: PurchaseOrder & { warehouseId: string } = {
        id: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
        ...poDetails,
        warehouse: Warehouse.MAIN_STORE, // Placeholder for legacy type
        warehouseId: poDetails.warehouseId,
        status: 'Ordered',
        items: orderItems,
        totalCost: orderItems.reduce((acc, item) => acc + item.total, 0)
    };

    onSave(order);
  };

  const handlePoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      if (name === 'supplierId') {
          const sup = suppliers.find(s => s.id === value);
          setPoDetails(prev => ({ ...prev, supplierId: value, supplierName: sup ? sup.name : '' }));
      } else {
          setPoDetails(prev => ({ ...prev, [name]: value }));
      }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col h-full max-w-7xl mx-auto">
      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Package className="text-primary-600" />
            Create Purchase Order
          </h2>
          <p className="text-slate-500 text-sm mt-1">Build a new stock order for suppliers.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} className="px-4 py-2 text-slate-500 hover:text-slate-700 font-medium transition-colors">
            Cancel
          </button>
          <button 
            onClick={handleSaveOrder}
            disabled={orderItems.length === 0}
            className="px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold shadow-lg shadow-primary-500/20 flex items-center gap-2"
          >
            <Save size={18} />
            Place Order
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 bg-slate-50/30">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: PO Details & Item Entry */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* 1. Order Details */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-2">
                    <Truck size={18} className="text-slate-400" />
                    Order Details
                </h3>
                
                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Supplier</label>
                   <select
                      name="supplierId"
                      value={poDetails.supplierId}
                      onChange={handlePoChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary-500 outline-none bg-white"
                    >
                      <option value="">Select Supplier...</option>
                      {suppliers.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Warehouse</label>
                        <select
                            name="warehouseId"
                            value={poDetails.warehouseId}
                            onChange={handlePoChange}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary-500 outline-none bg-white"
                        >
                            {warehouses.map(w => (
                                <option key={w.id} value={w.id}>{w.name}</option>
                            ))}
                            {warehouses.length === 0 && <option value="1">Main Warehouse (Default)</option>}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ref No.</label>
                        <input 
                            type="text" 
                            name="reference" 
                            value={poDetails.reference} 
                            readOnly 
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-mono"
                        />
                    </div>
                </div>
            </div>

            {/* 2. Add Products */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-2">
                    <Search size={18} className="text-slate-400" />
                    Find Products
                </h3>
                
                {!selectedProduct ? (
                    <>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                                type="text"
                                placeholder="Scan SKU or Search Name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:border-primary-500 outline-none text-sm"
                            />
                        </div>
                        <div className="max-h-60 overflow-y-auto border border-slate-100 rounded-lg">
                            {searchQuery && filteredProducts.map(p => (
                                <div 
                                    key={p.id}
                                    onClick={() => handleSelectProduct(p)}
                                    className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-50 last:border-0 flex items-center gap-3"
                                >
                                    <img src={p.image} className="w-8 h-8 rounded bg-slate-200 object-cover" alt=""/>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                                        <p className="text-xs text-slate-500">Stock: {p.stock || 0}</p>
                                    </div>
                                    <Plus size={16} className="text-primary-600" />
                                </div>
                            ))}
                            {searchQuery && filteredProducts.length === 0 && (
                                <div className="p-4 text-center text-xs text-slate-400">No products found</div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="space-y-4 animate-in slide-in-from-right-2">
                         <div className="flex items-start gap-3 bg-primary-50 p-3 rounded-lg border border-primary-100">
                             <img src={selectedProduct.image} className="w-12 h-12 rounded bg-white object-cover" alt=""/>
                             <div>
                                 <p className="font-bold text-primary-900 text-sm">{selectedProduct.name}</p>
                                 <p className="text-xs text-primary-700">Current Stock: {selectedProduct.stock || 0}</p>
                                 <button onClick={() => setSelectedProduct(null)} className="text-xs text-primary-600 underline mt-1">Change</button>
                             </div>
                         </div>
                         
                         <div className="grid grid-cols-2 gap-3">
                             <div>
                                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Qty</label>
                                 <input 
                                    type="number"
                                    min="1"
                                    value={currentItem.quantity}
                                    onChange={(e) => setCurrentItem(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 outline-none text-sm"
                                 />
                             </div>
                             <div>
                                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Cost ($)</label>
                                 <input 
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={currentItem.costPrice}
                                    onChange={(e) => setCurrentItem(prev => ({ ...prev, costPrice: parseFloat(e.target.value) || 0 }))}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 outline-none text-sm"
                                 />
                             </div>
                             <div className="col-span-2">
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Expiration Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input 
                                        type="date"
                                        value={currentItem.expiryDate}
                                        onChange={(e) => setCurrentItem(prev => ({ ...prev, expiryDate: e.target.value }))}
                                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 outline-none text-sm"
                                    />
                                </div>
                             </div>
                         </div>

                         <button 
                            onClick={addItemToOrder}
                            className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2"
                         >
                             Add to Order
                         </button>
                    </div>
                )}
            </div>

          </div>

          {/* Right Column: Order Summary (Cart) */}
          <div className="lg:col-span-8">
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
                 <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                     <h3 className="font-bold text-slate-800 flex items-center gap-2">
                         <ShoppingCart size={18} className="text-slate-500" />
                         Order Items ({orderItems.length})
                     </h3>
                     <span className="text-sm text-slate-500">Total Cost: <strong className="text-slate-800">${orderItems.reduce((acc, i) => acc + i.total, 0).toFixed(2)}</strong></span>
                 </div>
                 
                 <div className="flex-1 overflow-y-auto p-0">
                     <table className="w-full text-sm text-left">
                         <thead className="text-xs text-slate-400 uppercase bg-white sticky top-0">
                             <tr className="border-b border-slate-100">
                                 <th className="px-6 py-3 font-medium">Product</th>
                                 <th className="px-6 py-3 font-medium text-right">Quantity</th>
                                 <th className="px-6 py-3 font-medium text-right">Unit Cost</th>
                                 <th className="px-6 py-3 font-medium text-right">Total</th>
                                 <th className="px-6 py-3 font-medium text-right">Expiry</th>
                                 <th className="px-6 py-3 font-medium w-10"></th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                             {orderItems.map((item, idx) => (
                                 <tr key={idx} className="hover:bg-slate-50">
                                     <td className="px-6 py-4 font-medium text-slate-800">{item.productName}</td>
                                     <td className="px-6 py-4 text-right text-slate-600">{item.quantity}</td>
                                     <td className="px-6 py-4 text-right text-slate-600">${item.costPrice.toFixed(2)}</td>
                                     <td className="px-6 py-4 text-right font-bold text-slate-800">${item.total.toFixed(2)}</td>
                                     <td className="px-6 py-4 text-right text-slate-500 text-xs">{item.expiryDate || '-'}</td>
                                     <td className="px-6 py-4 text-center">
                                         <button onClick={() => removeItem(idx)} className="text-slate-400 hover:text-red-500 transition-colors">
                                             <Trash2 size={16} />
                                         </button>
                                     </td>
                                 </tr>
                             ))}
                             {orderItems.length === 0 && (
                                 <tr>
                                     <td colSpan={6} className="py-20 text-center text-slate-400">
                                         Your order is empty. Add items from the left.
                                     </td>
                                 </tr>
                             )}
                         </tbody>
                     </table>
                 </div>

                 <div className="p-4 bg-slate-50 border-t border-slate-200 text-right">
                     <p className="text-xs text-slate-500 uppercase font-bold mb-1">Grand Total</p>
                     <p className="text-3xl font-bold text-primary-700">${orderItems.reduce((acc, i) => acc + i.total, 0).toFixed(2)}</p>
                 </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};
