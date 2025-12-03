
import { supabase } from './supabaseClient';
import { Product, Supplier, PurchaseOrder, StockEntry, CategoryData, WarehouseData } from '../types';

// ==========================================
// HELPERS & CALCULATIONS
// ==========================================

export const calculateSellingPrice = (cost: number, marginPercent: number): number => {
  if (!cost) return 0;
  return cost + (cost * (marginPercent || 0) / 100);
};

const mapDbItemToProduct = (item: any): Product => ({
  id: item.item_id.toString(),
  name: item.item_name,
  reference: item.reference_number,
  category: (item.categories?.category_name) || 'General',
  barcode: item.barcode,
  supplierId: item.supplier_id?.toString(),
  expiryDate: item.expiration_date,
  costPrice: item.cost_price,
  margin: item.margin_percent,
  price: item.selling_price,
  isDiscounted: (item.discount_percent || 0) > 0,
  discountValue: (item.selling_price * (item.discount_percent || 0) / 100),
  image: item.image_url || 'https://via.placeholder.com/150',
  stock: item.stock_quantity,
  description: '', 
  unit: 'Item'
});

// ==========================================
// 1. CATEGORIES (CRUD)
// ==========================================

export const fetchCategories = async (): Promise<CategoryData[]> => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('category_name', { ascending: true });
      
    if (error) throw new Error(error.message);
    
    return (data || []).map((c: any) => ({
      id: c.category_id.toString(),
      name: c.category_name,
      description: c.description || ''
    }));
  } catch (error: any) {
    console.error('Error fetching categories:', error.message);
    // Return empty array to allow app to continue loading other data
    return [];
  }
};

// Kept for backward compatibility if needed, but App.tsx will be updated to use fetchCategories
export const getCategories = fetchCategories;

export const createCategory = async (name: string, description: string): Promise<CategoryData> => {
  try {
    const { data, error } = await supabase
        .from('categories')
        .insert([{ category_name: name, description }])
        .select()
        .single();
        
    if (error) throw new Error(error.message);
    
    return {
        id: data.category_id.toString(),
        name: data.category_name,
        description: data.description
    };
  } catch (error: any) {
    console.error('Error creating category:', error.message);
    throw error;
  }
};

export const updateCategory = async (id: number | string, name: string, description: string): Promise<CategoryData> => {
    try {
        const { data, error } = await supabase
            .from('categories')
            .update({ category_name: name, description })
            .eq('category_id', Number(id))
            .select()
            .single();
            
        if (error) throw new Error(error.message);
        
        return {
            id: data.category_id.toString(),
            name: data.category_name,
            description: data.description
        };
    } catch (error: any) {
        console.error('Error updating category:', error.message);
        throw error;
    }
}

export const deleteCategory = async (id: number | string): Promise<void> => {
    try {
        const { error } = await supabase
            .from('categories')
            .delete()
            .eq('category_id', Number(id));
            
        if (error) throw new Error(error.message);
    } catch (error: any) {
        console.error('Error deleting category:', error.message);
        throw error;
    }
}

// ==========================================
// 2. ITEMS (CRUD)
// ==========================================

export const getItems = async (): Promise<Product[]> => {
  try {
      const { data: items, error: itemsError } = await supabase.from('items').select('*').order('item_name', { ascending: true });
      
      if (itemsError) throw new Error(itemsError.message);
      
      // Separate fetch for reliability
      const { data: categories, error: catError } = await supabase.from('categories').select('*');
      
      const catMap = new Map();
      if (categories) {
          categories.forEach((c: any) => catMap.set(c.category_id, c));
      }

      return (items || []).map((item: any) => {
         const cat = catMap.get(item.category_id);
         return mapDbItemToProduct({
             ...item,
             categories: { category_name: cat ? cat.category_name : 'General' }
         });
      });
  } catch (err: any) {
      console.error('Unexpected error fetching items:', err.message || err);
      return [];
  }
};

export const createItem = async (product: Partial<Product>) => {
  let categoryId = 1; 
  if (product.category) {
      try {
          const { data: catData } = await supabase
            .from('categories')
            .select('category_id')
            .ilike('category_name', product.category)
            .maybeSingle();
          
          if (catData) {
            categoryId = catData.category_id;
          } else {
             // Auto-create category if missing
             const newCat = await createCategory(product.category, '');
             categoryId = parseInt(newCat.id);
          }
      } catch (e) {
          console.warn("Category lookup failed, defaulting to ID 1");
      }
  }

  const selling_price = calculateSellingPrice(product.costPrice || 0, product.margin || 0);

  const payload = {
    reference_number: product.reference,
    item_name: product.name,
    category_id: categoryId,
    barcode: product.barcode,
    supplier_id: product.supplierId ? parseInt(product.supplierId) : null,
    expiration_date: product.expiryDate || null,
    cost_price: product.costPrice,
    margin_percent: product.margin,
    selling_price: selling_price,
    discount_percent: 0,
    image_url: product.image,
    stock_quantity: product.stock || 0,
    created_at: new Date().toISOString()
  };

  const { data, error } = await supabase.from('items').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  
  // Re-fetch category name for return object
  const { data: catData } = await supabase.from('categories').select('category_name').eq('category_id', categoryId).single();
  return mapDbItemToProduct({
      ...data, 
      categories: { category_name: catData?.category_name || product.category }
  });
};

export const updateItem = async (id: string, updates: Partial<Product>) => {
  const payload: any = {};
  
  if (updates.name) payload.item_name = updates.name;
  if (updates.stock !== undefined) payload.stock_quantity = updates.stock;
  if (updates.costPrice !== undefined) payload.cost_price = updates.costPrice;
  if (updates.margin !== undefined) payload.margin_percent = updates.margin;
  if (updates.barcode) payload.barcode = updates.barcode;
  if (updates.reference) payload.reference_number = updates.reference;
  if (updates.image) payload.image_url = updates.image;
  if (updates.expiryDate) payload.expiration_date = updates.expiryDate;
  if (updates.supplierId) payload.supplier_id = parseInt(updates.supplierId);

  if (updates.category) {
      const { data: catData } = await supabase
        .from('categories')
        .select('category_id')
        .ilike('category_name', updates.category)
        .maybeSingle();
      
      if (catData) {
         payload.category_id = catData.category_id;
      }
  }
  
  if (updates.costPrice !== undefined || updates.margin !== undefined) {
      // Recalculate selling price if cost or margin changes
      // Note: This relies on frontend passing both or us fetching current values, 
      // strictly speaking we should probably fetch current values if one is missing.
      // For simplicity assuming UI passes updated figures.
      if (updates.costPrice !== undefined && updates.margin !== undefined) {
         payload.selling_price = calculateSellingPrice(updates.costPrice, updates.margin);
      }
  }
  
  if (updates.price) payload.selling_price = updates.price;

  const { data, error } = await supabase
    .from('items')
    .update(payload)
    .eq('item_id', parseInt(id))
    .select()
    .single();

  if (error) throw new Error(error.message);
  
  const { data: cat } = await supabase.from('categories').select('category_name').eq('category_id', data.category_id).single();
  
  return mapDbItemToProduct({ ...data, categories: cat });
};

export const deleteItem = async (id: string) => {
  const { error } = await supabase.from('items').delete().eq('item_id', parseInt(id));
  if (error) throw new Error(error.message);
  return true;
};

// ==========================================
// 3. SUPPLIERS (CRUD)
// ==========================================

export const getSuppliers = async (): Promise<Supplier[]> => {
  try {
    const { data, error } = await supabase.from('suppliers').select('*').order('supplier_name');
    if (error) throw new Error(error.message);
    
    return (data || []).map((s: any) => ({
        id: s.supplier_id.toString(),
        name: s.supplier_name,
        contactPerson: s.contact_person,
        phone: s.phone,
        email: s.email,
        address: s.address,
        category: 'General' 
    }));
  } catch (err: any) {
    console.error('Unexpected error fetching suppliers:', err.message || err);
    return [];
  }
};

export const createSupplier = async (supplier: Partial<Supplier>) => {
  const payload = {
    supplier_name: supplier.name,
    contact_person: supplier.contactPerson,
    phone: supplier.phone,
    email: supplier.email,
    address: supplier.address
  };
  const { data, error } = await supabase.from('suppliers').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return {
    id: data.supplier_id.toString(),
    name: data.supplier_name,
    contactPerson: data.contact_person,
    email: data.email,
    phone: data.phone,
    address: data.address,
    category: 'General'
  } as Supplier;
};

export const updateSupplier = async (id: string, updates: Partial<Supplier>) => {
  const payload: any = {};
  if (updates.name) payload.supplier_name = updates.name;
  if (updates.contactPerson) payload.contact_person = updates.contactPerson;
  if (updates.phone) payload.phone = updates.phone;
  if (updates.email) payload.email = updates.email;
  if (updates.address) payload.address = updates.address;

  const { data, error } = await supabase
    .from('suppliers')
    .update(payload)
    .eq('supplier_id', parseInt(id))
    .select()
    .single();

  if (error) throw new Error(error.message);
  
  return {
    id: data.supplier_id.toString(),
    name: data.supplier_name,
    contactPerson: data.contact_person,
    email: data.email,
    phone: data.phone,
    address: data.address,
    category: 'General'
  } as Supplier;
};

export const deleteSupplier = async (id: string) => {
  const { error } = await supabase.from('suppliers').delete().eq('supplier_id', parseInt(id));
  if (error) throw new Error(error.message);
  return true;
};

// ==========================================
// 4. WAREHOUSES (CRUD)
// ==========================================

export const getWarehouses = async (): Promise<WarehouseData[]> => {
   try {
       const { data, error } = await supabase.from('warehouses').select('*');
       if (error) throw new Error(error.message);
       return (data || []).map((w: any) => ({
          id: w.warehouse_id.toString(),
          name: w.warehouse_name,
          location: w.location
       }));
   } catch (err: any) {
       console.error("Unexpected error fetching warehouses:", err.message || err);
       return [];
   }
};

export const createWarehouse = async (name: string, location: string) => {
    const { data, error } = await supabase.from('warehouses').insert([{ warehouse_name: name, location }]).select().single();
    if(error) throw new Error(error.message);
    return { id: data.warehouse_id.toString(), name: data.warehouse_name, location: data.location };
}

export const updateWarehouse = async (id: string, name: string, location: string) => {
    const { data, error } = await supabase.from('warehouses').update({ warehouse_name: name, location }).eq('warehouse_id', parseInt(id)).select().single();
    if(error) throw new Error(error.message);
    return { id: data.warehouse_id.toString(), name: data.warehouse_name, location: data.location };
}

export const deleteWarehouse = async (id: string) => {
    const { error } = await supabase.from('warehouses').delete().eq('warehouse_id', parseInt(id));
    if(error) throw new Error(error.message);
    return true;
}

// ==========================================
// 5. PURCHASES & STOCK (CRUD)
// ==========================================

export const getPurchaseOrders = async (): Promise<PurchaseOrder[]> => {
  try {
      const { data, error } = await supabase
        .from('purchases')
        .select(`
          *,
          suppliers (supplier_name),
          warehouses (warehouse_name),
          stock_entries (
            quantity_added,
            cost_price,
            expiration_date,
            items (item_name, item_id)
          )
        `)
        .order('purchase_date', { ascending: false });

      if (error) throw new Error(error.message);

      return (data || []).map((p: any) => ({
        id: p.purchase_id.toString(),
        date: p.purchase_date ? p.purchase_date.split('T')[0] : '',
        supplierId: p.supplier_id?.toString() || '',
        supplierName: p.suppliers?.supplier_name || 'Unknown',
        reference: p.reference_number,
        warehouse: p.warehouses?.warehouse_name || 'Main',
        status: 'Received',
        totalCost: p.total_cost,
        items: p.stock_entries ? p.stock_entries.map((se: any) => ({
           productId: se.items?.item_id.toString(),
           productName: se.items?.item_name || 'Unknown Item',
           quantity: se.quantity_added,
           costPrice: se.cost_price,
           total: se.quantity_added * se.cost_price,
           expiryDate: se.expiration_date
        })) : []
      }));
  } catch (err: any) {
      console.error("Unexpected error fetching POs:", err.message || err);
      return [];
  }
};

export const createPurchaseOrder = async (po: PurchaseOrder & { warehouseId?: string }) => {
  const whId = po.warehouseId ? parseInt(po.warehouseId) : 1;

  const purchasePayload = {
    reference_number: po.reference,
    supplier_id: po.supplierId ? parseInt(po.supplierId) : null,
    warehouse_id: whId, 
    total_cost: po.totalCost,
    purchase_date: new Date().toISOString()
  };

  const { data: purchaseData, error: purchaseError } = await supabase
    .from('purchases')
    .insert([purchasePayload])
    .select()
    .single();

  if (purchaseError) throw new Error(purchaseError.message);

  for (const item of po.items) {
      const entryPayload = {
        purchase_id: purchaseData.purchase_id,
        item_id: parseInt(item.productId),
        warehouse_id: whId,
        quantity_added: item.quantity,
        cost_price: item.costPrice,
        expiration_date: item.expiryDate || null
      };
      
      const { error: entryError } = await supabase.from('stock_entries').insert(entryPayload);
      if (entryError) console.error("Error creating stock entry for item", item.productId, entryError);

      const { data: currentItem } = await supabase
        .from('items')
        .select('stock_quantity')
        .eq('item_id', parseInt(item.productId))
        .single();
      
      const newStock = (currentItem?.stock_quantity || 0) + item.quantity;

      await supabase
        .from('items')
        .update({ stock_quantity: newStock })
        .eq('item_id', parseInt(item.productId));
  }
  
  return {
     ...po,
     id: purchaseData.purchase_id.toString(),
     status: 'Received'
  } as PurchaseOrder;
};

export const deletePurchaseOrder = async (id: string) => {
  const { error } = await supabase.from('purchases').delete().eq('purchase_id', parseInt(id));
  if (error) throw new Error(error.message);
  return true;
};

// ==========================================
// 6. STOCK ENTRIES
// ==========================================

export const getStockEntries = async (): Promise<StockEntry[]> => {
    try {
        const { data, error } = await supabase
          .from('stock_entries')
          .select(`
            *,
            items (item_name),
            warehouses (warehouse_name)
          `)
          .order('created_at', { ascending: false });
      
        if (error) throw new Error(error.message);
      
        return (data || []).map((entry: any) => ({
          id: entry.stock_entry_id.toString(),
          purchaseId: entry.purchase_id?.toString(),
          itemId: entry.item_id.toString(),
          itemName: entry.items?.item_name || 'Unknown',
          warehouseId: entry.warehouse_id?.toString(),
          warehouseName: entry.warehouses?.warehouse_name,
          quantity: entry.quantity_added,
          costPrice: entry.cost_price,
          expiryDate: entry.expiration_date,
          date: entry.created_at
        }));
    } catch (err: any) {
        console.error("Unexpected error fetching stock entries:", err.message || err);
        return [];
    }
};

export const createStockEntry = async (entry: Partial<StockEntry>) => {
    const whId = entry.warehouseId ? parseInt(entry.warehouseId) : 1;
    
    const payload = {
        item_id: parseInt(entry.itemId!),
        quantity_added: entry.quantity,
        cost_price: entry.costPrice,
        expiration_date: entry.expiryDate || null,
        warehouse_id: whId,
        created_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('stock_entries').insert([payload]).select().single();
    if (error) throw new Error(error.message);

    // Update item stock
    const { data: item } = await supabase.from('items').select('stock_quantity').eq('item_id', parseInt(entry.itemId!)).single();
    if (item) {
        const newStock = (item.stock_quantity || 0) + (entry.quantity || 0);
        await supabase.from('items').update({ stock_quantity: newStock }).eq('item_id', parseInt(entry.itemId!));
    }

    const { data: itemInfo } = await supabase.from('items').select('item_name').eq('item_id', parseInt(entry.itemId!)).single();

    return {
      id: data.stock_entry_id.toString(),
      itemId: data.item_id.toString(),
      itemName: itemInfo?.item_name || 'Updated Item', 
      quantity: data.quantity_added,
      costPrice: data.cost_price,
      warehouseId: data.warehouse_id?.toString(),
      expiryDate: data.expiration_date,
      date: data.created_at
    } as StockEntry;
};

export const updateStockEntry = async (id: string, updates: Partial<StockEntry>) => {
    // First get the old entry to calculate stock diff
    const { data: oldEntry } = await supabase.from('stock_entries').select('*').eq('stock_entry_id', parseInt(id)).single();
    if (!oldEntry) throw new Error("Stock Entry not found");

    const { data: item } = await supabase.from('items').select('stock_quantity').eq('item_id', oldEntry.item_id).single();
    if (!item) throw new Error("Item not found");

    let currentStock = item.stock_quantity;
    
    // Revert old quantity
    currentStock = currentStock - oldEntry.quantity_added; 
    
    // Add new quantity
    const newQuantity = updates.quantity !== undefined ? updates.quantity : oldEntry.quantity_added;
    currentStock = currentStock + newQuantity; 

    const payload: any = {};
    if (updates.quantity !== undefined) payload.quantity_added = updates.quantity;
    if (updates.costPrice !== undefined) payload.cost_price = updates.costPrice;
    if (updates.expiryDate !== undefined) payload.expiration_date = updates.expiryDate;
    if (updates.warehouseId !== undefined) payload.warehouse_id = parseInt(updates.warehouseId);

    const { data: updatedEntry, error } = await supabase
        .from('stock_entries')
        .update(payload)
        .eq('stock_entry_id', parseInt(id))
        .select()
        .single();
    
    if (error) throw new Error(error.message);

    // If quantity changed, update master stock
    if (updates.quantity !== undefined && updates.quantity !== oldEntry.quantity_added) {
        await supabase.from('items').update({ stock_quantity: currentStock }).eq('item_id', oldEntry.item_id);
    }
    
    const { data: itemInfo } = await supabase.from('items').select('item_name').eq('item_id', oldEntry.item_id).single();

    return {
      id: updatedEntry.stock_entry_id.toString(),
      itemId: updatedEntry.item_id.toString(),
      itemName: itemInfo?.item_name || 'Updated Item',
      quantity: updatedEntry.quantity_added,
      costPrice: updatedEntry.cost_price,
      warehouseId: updatedEntry.warehouse_id?.toString(),
      expiryDate: updatedEntry.expiration_date,
      date: updatedEntry.created_at
    } as StockEntry;
};

export const deleteStockEntry = async (id: string) => {
    const { data: entry } = await supabase.from('stock_entries').select('*').eq('stock_entry_id', parseInt(id)).single();
    if (!entry) throw new Error("Entry not found");

    // Revert stock before deleting log
    const { data: item } = await supabase.from('items').select('stock_quantity').eq('item_id', entry.item_id).single();
    if (item) {
        const newStock = (item.stock_quantity || 0) - entry.quantity_added;
        await supabase.from('items').update({ stock_quantity: newStock }).eq('item_id', entry.item_id);
    }

    const { error } = await supabase.from('stock_entries').delete().eq('stock_entry_id', parseInt(id));
    if (error) throw new Error(error.message);
    
    return true;
};

export const processSale = async (cartItems: any[]) => {
    for (const item of cartItems) {
        const { data: currentItem } = await supabase
            .from('items')
            .select('stock_quantity')
            .eq('item_id', parseInt(item.id))
            .single();
        
        if (currentItem) {
            const newStock = Math.max(0, currentItem.stock_quantity - item.quantity);
            const { error } = await supabase
                .from('items')
                .update({ stock_quantity: newStock })
                .eq('item_id', parseInt(item.id));
            
            if (error) console.error(`Failed to update stock for item ${item.id}:`, error.message);
        }
    }
};

export const subscribeToInventory = (onUpdate: (payload: any) => void) => {
  return supabase.channel('items-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'items' },
      (payload) => {
        onUpdate(payload);
      }
    )
    .subscribe();
};
