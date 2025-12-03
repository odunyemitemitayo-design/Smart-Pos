import React from 'react';
import { Product } from '../types';
import { Plus, AlertCircle, PackageX } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
  disabled?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAdd, disabled = false }) => {
  const stock = product.stock ?? 0;
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOutOfStock && !disabled) {
      onAdd(product);
    }
  };

  return (
    <div 
      className={`
        bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full relative group 
        transition-all duration-300 
        ${!disabled && !isOutOfStock ? 'hover:shadow-md cursor-pointer hover:-translate-y-1' : ''}
        ${disabled ? 'opacity-90 pointer-events-none' : ''}
      `}
      onClick={(e) => !disabled && !isOutOfStock && handleAdd(e)}
    >
      {/* Status Badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 items-start">
        {isOutOfStock && (
          <span className="bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm flex items-center gap-1">
            <PackageX size={10} />
            OUT OF STOCK
          </span>
        )}
        {!isOutOfStock && isLowStock && (
          <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm flex items-center gap-1">
            <AlertCircle size={10} />
            LOW STOCK
          </span>
        )}
        {product.isDiscounted && (
          <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
            SALE
          </span>
        )}
      </div>

      <div className="relative h-40 overflow-hidden bg-slate-100">
        <img 
          src={product.image} 
          alt={product.name} 
          className={`
            w-full h-full object-cover transition-transform duration-500 
            ${!disabled ? 'group-hover:scale-110' : ''} 
            ${isOutOfStock ? 'grayscale opacity-60' : ''}
          `}
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x400?text=No+Image';
          }}
        />
        <div className={`absolute inset-0 bg-black/0 transition-colors ${!disabled ? 'group-hover:bg-black/5' : ''}`} />
        
        {!isOutOfStock && !disabled && (
          <button 
            onClick={handleAdd}
            className="absolute bottom-2 right-2 bg-white p-2.5 rounded-full shadow-lg text-slate-700 hover:text-primary-600 hover:scale-110 transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-200"
            aria-label="Add to cart"
          >
            <Plus size={20} />
          </button>
        )}
      </div>
      
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-semibold text-slate-800 text-lg leading-tight mb-1">{product.name}</h3>
        <p className="text-slate-500 text-sm line-clamp-2 flex-grow min-h-[2.5em]">{product.description}</p>
        
        <div className="mt-4 flex items-end justify-between">
          <div className="flex flex-col">
            {product.isDiscounted && product.discountValue ? (
               <div className="flex flex-col">
                 <span className="text-xs text-slate-400 line-through decoration-slate-400/50">
                    ${((product.price || 0) + (product.discountValue || 0)).toFixed(2)}
                 </span>
                 <span className="font-bold text-rose-600 text-lg">
                    ${product.price.toFixed(2)}
                 </span>
               </div>
            ) : (
                <span className={`font-bold text-slate-900 text-lg ${isOutOfStock ? 'text-slate-400' : ''}`}>
                    ${product.price.toFixed(2)}
                </span>
            )}
          </div>
          <span className="text-[10px] font-bold tracking-wide text-slate-500 bg-slate-100 border border-slate-200 px-2 py-1 rounded-full uppercase">
            {product.category}
          </span>
        </div>
      </div>
    </div>
  );
};