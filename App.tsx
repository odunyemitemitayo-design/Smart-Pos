
import React, { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { CategoryFilter } from './components/CategoryFilter';
import { ProductCard } from './components/ProductCard';
import { CartSidebar } from './components/CartSidebar';
import { CheckoutModal } from './components/CheckoutModal';
import { StoreManagement } from './components/StoreManagement';
import { Category, Product, CartItem, Supplier, PurchaseOrder, StockTransfer, Sale, StockEntry, WarehouseData, CategoryData } from './types';
import { getUpsellSuggestion } from './services/geminiService';
import { AlertCircle } from 'lucide-react';

// Import Supabase Services
import { 
    getItems, 
    getSuppliers, 
    createItem, 
    updateItem, 
    deleteItem,
    createSupplier, 
    updateSupplier,
    deleteSupplier,
    getPurchaseOrders,
    createPurchaseOrder, 
    deletePurchaseOrder,
    processSale, 
    subscribeToInventory,
    getStockEntries,
    createStockEntry,
    updateStockEntry,
    deleteStockEntry,
    getWarehouses,
    createWarehouse,
    updateWarehouse,
    deleteWarehouse,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory
} from './services/supabaseService';

const App: React.FC = () => {
  // Application State
  const [activeView, setActiveView] = useState<'pos' | 'management'>('pos');
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [stockEntries, setStockEntries] = useState<StockEntry[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseData[]>([]);
  const [categories, setCategories] = useState<CategoryData[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // Data Loading States
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  
  // AI State
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{ message: string; recommendedProductIds: string[] } | null>(null);

  // --- SUPABASE INTEGRATION ---

  // 1. Fetch Initial Data with Fault Tolerance
  useEffect(() => {
    const fetchData = async () => {
      setIsDataLoading(true);
      setDataError(null);
      
      try {
        // We load these sequentially or individually so one failure doesn't break the whole app
        // Using Promise.allSettled would be ideal, but let's do safe individual fetches
        
        console.log("Starting data fetch...");

        try {
            const itemsData = await getItems();
            setProducts(itemsData);
        } catch (e) { console.error("Failed to load items", e); }

        try {
            const suppliersData = await getSuppliers();
            setSuppliers(suppliersData);
        } catch (e) { console.error("Failed to load suppliers", e); }

        try {
             const poData = await getPurchaseOrders();
             setPurchaseOrders(poData);
        } catch (e) { console.error("Failed to load POs", e); }

        try {
            const entriesData = await getStockEntries();
            setStockEntries(entriesData);
        } catch (e) { console.error("Failed to load Stock Entries", e); }

        try {
            const warehouseData = await getWarehouses();
            setWarehouses(warehouseData);
        } catch (e) { console.error("Failed to load Warehouses", e); }

        try {
            const categoryData = await fetchCategories();
            setCategories(categoryData);
        } catch (e) { console.error("Failed to load Categories", e); }

      } catch (error: any) {
        console.error("Critical error during data fetch:", error);
        setDataError(error.message || "Failed to connect to database");
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchData();
  }, []);

  // 2. Realtime Subscriptions
  useEffect(() => {
    const channel = subscribeToInventory((payload) => {
       // Refresh inventory on ANY change (Insert, Update, Delete)
       if (['INSERT', 'UPDATE', 'DELETE'].includes(payload.eventType)) {
          getItems().then(setProducts).catch(console.error);
       }
    });

    return () => {
       channel.unsubscribe();
    }
  }, []);


  // Filter products for POS
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Handle string comparison for category since we might mix Enums and DB strings
      const productCat = typeof product.category === 'string' ? product.category : product.category.toString();
      
      const matchesCategory = selectedCategory === 'All' || productCat === selectedCategory;
      
      const matchesSearch = 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (product.barcode && product.barcode.includes(searchQuery)) ||
        (product.reference && product.reference.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery, products]);

  // Management Logic - Wrapped with Supabase Calls
  const handleAddProduct = async (newProduct: Product) => {
    try {
        const created = await createItem(newProduct);
        setProducts(prev => [created, ...prev]);
        // Refresh categories just in case a new one was auto-created
        fetchCategories().then(setCategories);
    } catch (e) {
        console.error("Error creating item:", e);
        alert("Error creating item: " + (e as Error).message);
    }
  };

  const handleUpdateProduct = async (productId: string, updates: Partial<Product>) => {
    try {
        const updated = await updateItem(productId, updates);
        setProducts(prev => prev.map(p => p.id === productId ? updated : p));
        // Refresh categories just in case
        fetchCategories().then(setCategories);
    } catch (e) {
        console.error("Error updating item:", e);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
      try {
          await deleteItem(productId);
          setProducts(prev => prev.filter(p => p.id !== productId));
      } catch (e) {
          console.error("Error deleting item:", e);
          alert("Failed to delete item: " + (e as Error).message);
      }
  };

  const handleAddSupplier = async (newSupplier: Supplier) => {
    try {
        const created = await createSupplier(newSupplier);
        setSuppliers(prev => [...prev, created]);
    } catch (e) {
        console.error("Error creating supplier:", e);
    }
  };

  const handleUpdateSupplier = async (id: string, updates: Partial<Supplier>) => {
      try {
          const updated = await updateSupplier(id, updates);
          setSuppliers(prev => prev.map(s => s.id === id ? updated : s));
      } catch (e) {
          console.error("Error updating supplier:", e);
      }
  };

  const handleDeleteSupplier = async (id: string) => {
      try {
          await deleteSupplier(id);
          setSuppliers(prev => prev.filter(s => s.id !== id));
      } catch (e) {
          console.error("Error deleting supplier:", e);
      }
  };

  // Warehouse CRUD
  const handleAddWarehouse = async (name: string, location: string) => {
    try {
      const created = await createWarehouse(name, location);
      setWarehouses(prev => [...prev, created]);
    } catch(e) { console.error("Error creating warehouse", e); }
  }

  const handleUpdateWarehouse = async (id: string, name: string, location: string) => {
    try {
      const updated = await updateWarehouse(id, name, location);
      setWarehouses(prev => prev.map(w => w.id === id ? updated : w));
    } catch(e) { console.error("Error updating warehouse", e); }
  }

  const handleDeleteWarehouse = async (id: string) => {
    try {
      await deleteWarehouse(id);
      setWarehouses(prev => prev.filter(w => w.id !== id));
    } catch(e) { console.error("Error deleting warehouse", e); }
  }

  // Category CRUD
  const handleAddCategory = async (name: string, description: string) => {
      try {
          const created = await createCategory(name, description);
          setCategories(prev => [...prev, created]);
      } catch(e) { console.error("Error creating category", e); }
  }

  const handleUpdateCategory = async (id: string, name: string, description: string) => {
      try {
          const updated = await updateCategory(id, name, description);
          setCategories(prev => prev.map(c => c.id === id ? updated : c));
      } catch(e) { console.error("Error updating category", e); }
  }

  const handleDeleteCategory = async (id: string) => {
      try {
          await deleteCategory(id);
          setCategories(prev => prev.filter(c => c.id !== id));
      } catch(e) { console.error("Error deleting category", e); }
  }


  const handleCreatePO = async (order: PurchaseOrder, warehouseId?: string) => {
      try {
         // Pass the warehouse ID if selected
         const created = await createPurchaseOrder({ ...order, warehouseId });
         setPurchaseOrders(prev => [created, ...prev]);
         
         // Refetch stock entries and products as PO affects both
         const [updatedItems, updatedEntries] = await Promise.all([getItems(), getStockEntries()]);
         setProducts(updatedItems);
         setStockEntries(updatedEntries);
      } catch (e) {
         console.error("Error creating PO:", e);
         alert("Failed to create Purchase Order: " + (e as Error).message);
      }
  };

  const handleDeletePO = async (id: string) => {
      if (window.confirm("Are you sure you want to delete this purchase order? Inventory counts will NOT be automatically reverted.")) {
         try {
             await deletePurchaseOrder(id);
             setPurchaseOrders(prev => prev.filter(o => o.id !== id));
         } catch (e) {
             console.error("Error deleting PO:", e);
             alert("Failed to delete PO: " + (e as Error).message);
         }
      }
  };

  const handleReceivePO = (orderId: string) => {
     setPurchaseOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Received' } : o));
  };

  const handleAddTransfer = (transfer: StockTransfer) => {
     setTransfers(prev => [...prev, transfer]);
  };

  // Stock Entry Handlers
  const handleAddStockEntry = async (entry: Partial<StockEntry>) => {
      try {
          const created = await createStockEntry(entry);
          setStockEntries(prev => [created, ...prev]);
          // Refresh products to see updated stock
          const updatedItems = await getItems();
          setProducts(updatedItems);
      } catch (e) {
          console.error("Error creating stock entry:", e);
          alert("Failed to add stock entry: " + (e as Error).message);
      }
  };

  const handleUpdateStockEntry = async (id: string, entry: Partial<StockEntry>) => {
      try {
          const updated = await updateStockEntry(id, entry);
          setStockEntries(prev => prev.map(e => e.id === id ? updated : e));
          // Refresh products to see updated stock
          const updatedItems = await getItems();
          setProducts(updatedItems);
      } catch (e) {
          console.error("Error updating stock entry:", e);
          alert("Failed to update stock entry: " + (e as Error).message);
      }
  };

  const handleDeleteStockEntry = async (id: string) => {
      try {
          await deleteStockEntry(id);
          setStockEntries(prev => prev.filter(e => e.id !== id));
          // Refresh products to see updated stock (reverted)
          const updatedItems = await getItems();
          setProducts(updatedItems);
      } catch (e) {
          console.error("Error deleting stock entry:", e);
          alert("Failed to delete stock entry: " + (e as Error).message);
      }
  };

  // Cart Logic
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setAiSuggestion(null);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      return prev.map((item) => {
        if (item.id === id) {
          return { ...item, quantity: Math.max(0, item.quantity + delta) };
        }
        return item;
      }).filter((item) => item.quantity > 0);
    });
    setAiSuggestion(null);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    setAiSuggestion(null);
  };

  const clearCart = () => {
    setCart([]);
    setAiSuggestion(null);
  };

  // AI Handler
  const handleAiAssist = async () => {
    if (isLoadingAi) return;
    setIsLoadingAi(true);
    const suggestion = await getUpsellSuggestion(cart, products);
    if (suggestion) {
      setAiSuggestion(suggestion);
    }
    setIsLoadingAi(false);
  };

  // Checkout & Sale Processing
  const handleProcessSale = (paymentMethod: 'Cash' | 'Card') => {
    // 1. Process Sale in DB (Deduct Stock)
    processSale(cart).catch(err => console.error("Stock deduction failed", err));

    // 2. Optimistic UI update for speed
    const updatedProducts = [...products];
    cart.forEach(cartItem => {
       const idx = updatedProducts.findIndex(p => p.id === cartItem.id);
       if (idx !== -1) {
          const currentStock = updatedProducts[idx].stock || 0;
          updatedProducts[idx] = {
             ...updatedProducts[idx],
             stock: Math.max(0, currentStock - cartItem.quantity)
          };
       }
    });
    setProducts(updatedProducts);

    // 3. Record Sale Locally (In real app, save to 'sales' table in DB)
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * 1.08;
    const newSale: Sale = {
       id: 'REC-' + Math.floor(100000 + Math.random() * 900000),
       date: new Date().toLocaleString(),
       timestamp: Date.now(),
       items: cart.map(item => ({
          productId: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity
       })),
       totalAmount,
       paymentMethod,
       user: 'Alex Doe'
    };
    setSales(prev => [newSale, ...prev]);

    return newSale.id; // Return receipt ID
  };

  const handleCheckoutComplete = () => {
    setIsCheckoutOpen(false);
    clearCart();
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * 1.08;

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      <Header 
        searchQuery={searchQuery} 
        onSearchChange={setSearchQuery}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      {dataError && (
        <div className="bg-red-50 px-6 py-2 border-b border-red-100 flex items-center justify-center gap-2 text-sm text-red-700">
           <AlertCircle size={16} />
           <span>Connection Issue: {dataError}</span>
        </div>
      )}

      {activeView === 'pos' ? (
        <main className="flex-grow flex overflow-hidden">
          {/* Left Side: Products */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Filters */}
            <div className="px-6 py-4 bg-white border-b border-slate-100 z-10">
              <CategoryFilter 
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory} 
              />
            </div>

            {/* Product Grid */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                {filteredProducts.map((product) => (
                  <div key={product.id} className={aiSuggestion?.recommendedProductIds.includes(product.id) ? "ring-2 ring-purple-500 rounded-xl relative" : ""}>
                     {aiSuggestion?.recommendedProductIds.includes(product.id) && (
                       <div className="absolute -top-3 -right-2 bg-purple-600 text-white text-[10px] font-bold px-2 py-1 rounded-full z-10 shadow-sm animate-bounce">
                         AI Pick
                       </div>
                     )}
                     <ProductCard product={product} onAdd={addToCart} />
                  </div>
                ))}
                
                {filteredProducts.length === 0 && (
                   <div className="col-span-full text-center py-20 text-slate-400">
                      {isDataLoading ? (
                          <div className="flex flex-col items-center">
                             <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
                             <p>Connecting to Database...</p>
                          </div>
                      ) : (
                          <p>No products found.</p>
                      )}
                   </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Side: Cart */}
          <div className="hidden md:block h-full z-20">
             <CartSidebar 
               cart={cart}
               onUpdateQuantity={updateQuantity}
               onRemove={removeFromCart}
               onClear={clearCart}
               onCheckout={() => setIsCheckoutOpen(true)}
               onAiAssist={handleAiAssist}
               aiSuggestion={aiSuggestion}
               isLoadingAi={isLoadingAi}
             />
          </div>

          {/* Mobile Cart Toggle */}
          {cart.length > 0 && (
            <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-lg z-50 flex justify-between items-center">
               <div className="text-slate-800 font-bold">
                 {cart.reduce((a, b) => a + b.quantity, 0)} Items
               </div>
               <button 
                 onClick={() => setIsCheckoutOpen(true)}
                 className="bg-primary-600 text-white px-6 py-2 rounded-lg font-bold"
               >
                 View Cart
               </button>
            </div>
          )}
        </main>
      ) : (
        <StoreManagement 
          products={products}
          suppliers={suppliers}
          purchaseOrders={purchaseOrders}
          transfers={transfers}
          sales={sales}
          stockEntries={stockEntries}
          warehouses={warehouses}
          categories={categories}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onAddSupplier={handleAddSupplier}
          onUpdateSupplier={handleUpdateSupplier}
          onDeleteSupplier={handleDeleteSupplier}
          onCreatePO={handleCreatePO}
          onReceivePO={handleReceivePO}
          onDeletePO={handleDeletePO}
          onAddTransfer={handleAddTransfer}
          onAddStockEntry={handleAddStockEntry}
          onUpdateStockEntry={handleUpdateStockEntry}
          onDeleteStockEntry={handleDeleteStockEntry}
          onAddWarehouse={handleAddWarehouse}
          onUpdateWarehouse={handleUpdateWarehouse}
          onDeleteWarehouse={handleDeleteWarehouse}
          onAddCategory={handleAddCategory}
          onUpdateCategory={handleUpdateCategory}
          onDeleteCategory={handleDeleteCategory}
        />
      )}

      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={handleCheckoutComplete}
        total={cartTotal}
        cart={cart}
        onProcessPayment={handleProcessSale}
      />
    </div>
  );
};

export default App;
