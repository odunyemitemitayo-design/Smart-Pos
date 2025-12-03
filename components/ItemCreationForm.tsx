
import React, { useState, useEffect } from 'react';
import { Product, Supplier, CategoryData } from '../types';
import { Upload, Barcode, Calculator, Calendar, Tag, RefreshCw, Save, Printer, Image as ImageIcon, Sparkles, Box, ScanLine, Truck, Check, AlertCircle } from 'lucide-react';
import { ProductCard } from './ProductCard';

interface ItemCreationFormProps {
  suppliers: Supplier[];
  categories: CategoryData[];
  initialData?: Product | null;
  onSave: (product: Product) => void;
  onCancel: () => void;
}

export const ItemCreationForm: React.FC<ItemCreationFormProps> = ({ suppliers, categories, initialData, onSave, onCancel }) => {
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: categories.length > 0 ? categories[0].name : 'General',
    supplierId: '',
    supplier: '',
    expiryDate: '',
    costPrice: 0,
    margin: 50, 
    price: 0,
    barcode: '',
    reference: '',
    description: '',
    image: '',
    isDiscounted: false,
    discountValue: 0
  });

  const [barcodeValid, setBarcodeValid] = useState(true);

  // Initialize Data (Create vs Edit)
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        // Ensure category matches one in the list or default
        category: typeof initialData.category === 'string' ? initialData.category : 'General',
        supplierId: initialData.supplierId || '',
        supplier: initialData.supplier || '',
        expiryDate: initialData.expiryDate || '',
        costPrice: initialData.costPrice || 0,
        margin: initialData.margin || 0,
        price: initialData.price,
        barcode: initialData.barcode || '',
        reference: initialData.reference || '',
        description: initialData.description || '',
        image: initialData.image,
        isDiscounted: initialData.isDiscounted || false,
        discountValue: initialData.discountValue || 0
      });
      setBarcodeValid(true);
    } else {
      generateSystemIds();
      // Set a random initial image for new items
      setFormData(prev => ({
          ...prev,
          category: categories.length > 0 ? categories[0].name : 'General',
          image: `https://picsum.photos/400/400?random=${Math.floor(Math.random() * 1000)}`
      }));
    }
  }, [initialData, categories]);

  // Validate barcode whenever it changes
  useEffect(() => {
      if (formData.barcode.length === 13) {
          setBarcodeValid(validateEAN13(formData.barcode));
      } else {
          setBarcodeValid(true); // Don't show error for short/partial codes, only invalid full ones
      }
  }, [formData.barcode]);

  // Auto-calculate selling price when cost or margin changes
  useEffect(() => {
    const cost = parseFloat(formData.costPrice.toString()) || 0;
    const margin = parseFloat(formData.margin.toString()) || 0;
    // Selling Price = Cost + (Cost * Margin / 100)
    const sellingPrice = cost + (cost * (margin / 100));
    setFormData(prev => ({ ...prev, price: parseFloat(sellingPrice.toFixed(2)) }));
  }, [formData.costPrice, formData.margin]);

  // --- EAN-13 Logic ---
  const calculateEAN13Checksum = (code: string) => {
    const digits = code.split('').map(Number);
    let sum = 0;
    for (let i = 0; i < 12; i++) {
        sum += digits[i] * (i % 2 === 0 ? 1 : 3);
    }
    const remainder = sum % 10;
    return (10 - remainder) % 10;
  };

  const validateEAN13 = (code: string) => {
      if (!/^\d{13}$/.test(code)) return false;
      const checksum = calculateEAN13Checksum(code.slice(0, 12));
      return checksum === parseInt(code[12]);
  };

  const generateEAN13 = () => {
      // 1. Prefix (e.g. 200 for internal use)
      let code = "200"; 
      // 2. Generate next 9 digits randomly
      for (let i = 0; i < 9; i++) {
          code += Math.floor(Math.random() * 10);
      }
      // 3. Calculate checksum
      const checksum = calculateEAN13Checksum(code);
      return code + checksum;
  };

  const generateSystemIds = () => {
    const randomRef = 'REF-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    const ean13 = generateEAN13();
    setFormData(prev => ({
      ...prev,
      reference: randomRef,
      barcode: prev.barcode || ean13
    }));
  };

  const regenerateBarcode = () => {
    const ean13 = generateEAN13();
    setFormData(prev => ({ ...prev, barcode: ean13 }));
  };

  const generateRandomImage = () => {
     setFormData(prev => ({
        ...prev,
        image: `https://picsum.photos/400/400?random=${Math.floor(Math.random() * 1000)}`
     }));
  }

  const handlePrintLabel = () => {
      const printWindow = window.open('', '', 'width=400,height=300');
      if (printWindow) {
          printWindow.document.write(`
            <html>
                <head>
                    <title>Print Label</title>
                    <style>
                        body { font-family: sans-serif; text-align: center; padding: 20px; }
                        .label { border: 2px dashed #000; padding: 10px; display: inline-block; width: 200px; }
                        .price { font-size: 24px; font-weight: bold; margin: 5px 0; }
                        .name { font-size: 12px; margin-bottom: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                        .barcode { font-family: 'Courier New', monospace; letter-spacing: 2px; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <div class="label">
                        <div class="name">${formData.name || 'Product Name'}</div>
                        <div class="price">$${formData.price.toFixed(2)}</div>
                        <div style="height: 40px; background: #333; margin: 5px 10px;"></div> <!-- Mock Barcode Lines -->
                        <div class="barcode">${formData.barcode}</div>
                    </div>
                    <script>window.print();</script>
                </body>
            </html>
          `);
          printWindow.document.close();
      }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    // Handle checkbox
    if (type === 'checkbox') {
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({ ...prev, [name]: checked }));
        return;
    }
    
    // Handle Supplier Selection specifically
    if (name === 'supplierId') {
        const selectedSupplier = suppliers.find(s => s.id === value);
        setFormData(prev => ({
            ...prev,
            supplierId: value,
            supplier: selectedSupplier ? selectedSupplier.name : ''
        }));
        return;
    }

    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create new product object
    // If editing, preserve ID, else generate temp one (Supabase will replace it with real ID anyway)
    const product: Product = {
      id: initialData ? initialData.id : Math.random().toString(36).substr(2, 9),
      name: formData.name || 'New Product',
      category: formData.category,
      price: formData.price,
      costPrice: formData.costPrice,
      margin: formData.margin,
      description: formData.description || 'No description provided.',
      image: formData.image || 'https://via.placeholder.com/400',
      barcode: formData.barcode,
      reference: formData.reference,
      supplier: formData.supplier,
      supplierId: formData.supplierId,
      expiryDate: formData.expiryDate,
      isDiscounted: formData.isDiscounted,
      discountValue: formData.discountValue,
      stock: initialData ? initialData.stock : 0 // Preserve stock if editing
    };

    onSave(product);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col h-full max-w-7xl mx-auto">
      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-20 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            {initialData ? 'Edit Product' : 'Create Product'}
          </h2>
          <p className="text-slate-500 text-sm mt-1">Add details, generate barcode, and set pricing.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} className="px-5 py-2.5 text-slate-500 hover:text-slate-700 font-medium transition-colors hover:bg-slate-50 rounded-lg">
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-bold shadow-lg shadow-primary-500/20 flex items-center gap-2 transition-all hover:-translate-y-0.5 active:scale-95"
          >
            <Save size={18} />
            {initialData ? 'Update Item' : 'Save Item'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN (8 cols) - Main Info & Barcode */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* 1. Basic Information */}
            <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2 pb-4 border-b border-slate-50">
                <Tag size={20} className="text-primary-500" />
                Product Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Product Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Premium Arabica Coffee Beans"
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none bg-white"
                  >
                    {categories.length > 0 ? categories.map(cat => (
                       <option key={cat.id} value={cat.name}>{cat.name}</option>
                    )) : (
                       <option value="General">General</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Supplier</label>
                  <select
                    name="supplierId"
                    value={formData.supplierId}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none bg-white"
                  >
                    <option value="">Select Supplier...</option>
                    {suppliers.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-2">Expiration Date</label>
                   <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        type="date"
                        name="expiryDate"
                        value={formData.expiryDate}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                      />
                   </div>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                  <textarea
                    name="description"
                    rows={3}
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter details about the product..."
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none resize-none"
                  />
                </div>
              </div>
            </section>

            {/* 2. Barcode & Identification - Enhanced UI */}
            <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm overflow-hidden relative">
               <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
                 <ScanLine size={120} />
               </div>
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2 pb-4 border-b border-slate-50">
                <Barcode size={20} className="text-primary-500" />
                Barcode & Identification
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Barcode Input & Actions */}
                <div className="space-y-4">
                  <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                          Barcode Number (EAN-13)
                          {!barcodeValid && <span className="text-red-500 text-xs ml-2 font-normal">(Invalid Checksum)</span>}
                          {barcodeValid && formData.barcode.length === 13 && <span className="text-emerald-500 text-xs ml-2 font-normal flex items-center inline-flex gap-1"><Check size={12}/> Valid</span>}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="barcode"
                          value={formData.barcode}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 rounded-lg border ${barcodeValid ? 'border-slate-200 focus:border-primary-500' : 'border-red-300 focus:border-red-500'} focus:ring-4 focus:ring-primary-500/10 transition-all outline-none font-mono text-sm tracking-wider`}
                          placeholder="Scan or enter code"
                        />
                        {!barcodeValid && <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" size={18} />}
                      </div>
                  </div>
                  
                  <div className="flex gap-3">
                     <button 
                        type="button" 
                        onClick={regenerateBarcode}
                        className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                      >
                        <RefreshCw size={16} />
                        Auto-Generate
                      </button>
                      <button 
                        type="button" 
                        className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 shadow-md"
                        onClick={handlePrintLabel}
                      >
                        <Printer size={16} />
                        Print Label
                      </button>
                  </div>

                   <div className="pt-4">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Internal Reference</label>
                      <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 rounded-lg border border-slate-100 text-slate-500 font-mono text-sm">
                         <Box size={16} />
                         {formData.reference}
                      </div>
                  </div>
                </div>

                {/* Live Barcode Preview */}
                <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Live Preview</span>
                    
                    {/* Simulated Barcode Visual */}
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                       <div className="flex items-end h-16 gap-[2px] justify-center min-w-[180px]">
                           {/* Start Guard */}
                           <div className="w-[3px] h-full bg-slate-900"></div>
                           <div className="w-[2px] h-full bg-white"></div>
                           <div className="w-[3px] h-full bg-slate-900"></div>
                           <div className="w-[2px] h-full bg-white"></div>

                           {/* Dynamic Bars based on string */}
                           {formData.barcode.split('').slice(0, 12).map((char, i) => {
                               const num = parseInt(char) || 0;
                               return (
                                   <React.Fragment key={i}>
                                       <div className={`${num % 2 === 0 ? 'w-[4px]' : 'w-[2px]'} h-[85%] bg-slate-800`}></div>
                                       <div className="w-[2px] h-full bg-white"></div>
                                   </React.Fragment>
                               )
                           })}
                           
                           {/* End Guard */}
                           <div className="w-[3px] h-full bg-slate-900"></div>
                           <div className="w-[2px] h-full bg-white"></div>
                           <div className="w-[3px] h-full bg-slate-900"></div>
                       </div>
                       <div className="text-center font-mono text-sm mt-2 tracking-[0.2em] text-slate-800 font-bold">
                           {formData.barcode}
                       </div>
                    </div>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN (4 cols) - Preview & Pricing */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Live Product Card Preview */}
            <div className="bg-gradient-to-br from-slate-100 to-slate-200 p-6 rounded-2xl border border-slate-200 shadow-inner flex flex-col items-center">
                <div className="flex items-center gap-2 mb-4 text-slate-500">
                    <Sparkles size={16} className="text-purple-500" />
                    <span className="text-xs font-bold uppercase tracking-wider">POS Preview</span>
                </div>
                <div className="w-[260px] pointer-events-none transform transition-transform duration-500 hover:scale-105 origin-top">
                     <ProductCard 
                        product={{
                            id: 'preview',
                            name: formData.name || 'Product Name',
                            category: formData.category,
                            price: formData.price,
                            image: formData.image,
                            description: formData.description || 'Description...',
                            stock: initialData ? initialData.stock : 100,
                            costPrice: formData.costPrice,
                            margin: formData.margin,
                            isDiscounted: formData.isDiscounted,
                            discountValue: formData.discountValue,
                        }}
                        onAdd={() => {}} 
                        disabled={true}
                     />
                </div>
            </div>

            {/* Pricing Logic */}
            <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Calculator size={100} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2 relative z-10 pb-4 border-b border-slate-50">
                <Calculator size={20} className="text-primary-500" />
                Cost & Pricing
              </h3>

              <div className="space-y-5 relative z-10">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Cost Price ($)</label>
                  <input
                    type="number"
                    name="costPrice"
                    min="0"
                    step="0.01"
                    value={formData.costPrice}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Margin (%)</label>
                    <input
                      type="number"
                      name="margin"
                      min="0"
                      value={formData.margin}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                    />
                  </div>
                  <div className="pt-6 text-slate-400 text-xl font-light">
                    =
                  </div>
                </div>

                <div className="bg-primary-50 p-4 rounded-xl border border-primary-100 text-center relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 bg-primary-100 w-16 h-16 rounded-full opacity-50"></div>
                  <label className="block text-xs font-bold text-primary-700 uppercase tracking-wider mb-1 relative z-10">Calculated Selling Price</label>
                  <div className="flex items-center justify-center gap-1 relative z-10">
                    <span className="text-lg font-bold text-primary-600 self-start mt-2">$</span>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      readOnly
                      className="w-32 bg-transparent text-5xl font-extrabold text-primary-700 outline-none border-none p-0 text-center"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-3 mb-3 cursor-pointer p-2 hover:bg-slate-50 rounded-lg transition-colors">
                     <input 
                      type="checkbox" 
                      id="isDiscounted" 
                      name="isDiscounted"
                      checked={formData.isDiscounted}
                      onChange={handleChange}
                      className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500 cursor-pointer"
                    />
                    <label htmlFor="isDiscounted" className="text-sm font-medium text-slate-700 select-none cursor-pointer flex-1">Apply Discount</label>
                  </div>
                  
                  {formData.isDiscounted && (
                     <div className="animate-in slide-in-from-top-2 duration-200 bg-rose-50 p-4 rounded-lg border border-rose-100">
                        <label className="block text-xs font-bold text-rose-500 uppercase tracking-wider mb-1">Discount Amount ($)</label>
                        <input
                          type="number"
                          name="discountValue"
                          min="0"
                          step="0.01"
                          value={formData.discountValue}
                          onChange={handleChange}
                          className="w-full px-4 py-2 rounded-lg border border-rose-200 focus:border-rose-500 text-rose-700 font-bold transition-all outline-none bg-white"
                        />
                        <p className="text-xs text-rose-400 mt-2">Final Price: <span className="font-bold">${(formData.price - formData.discountValue).toFixed(2)}</span></p>
                     </div>
                  )}
                </div>
              </div>
            </section>

             {/* Image URL Input */}
             <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <ImageIcon size={18} className="text-primary-500" />
                    Product Image
                </h3>
                <div className="flex gap-2">
                   <input
                     type="text"
                     name="image"
                     value={formData.image}
                     onChange={handleChange}
                     placeholder="Image URL..."
                     className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:border-primary-500 outline-none text-xs"
                   />
                   <button 
                     type="button"
                     onClick={generateRandomImage}
                     className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 text-xs font-bold whitespace-nowrap"
                   >
                     Random
                   </button>
                </div>
             </section>
          </div>
        </form>
      </div>
    </div>
  );
};
