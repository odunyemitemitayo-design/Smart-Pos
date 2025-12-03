import React, { useState } from 'react';
import { CartItem, Product } from '../types';
import { Trash2, Plus, Minus, ShoppingBag, Sparkles, CreditCard } from 'lucide-react';

interface CartSidebarProps {
  cart: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onCheckout: () => void;
  onAiAssist: () => void;
  aiSuggestion: { message: string; recommendedProductIds: string[] } | null;
  isLoadingAi: boolean;
}

export const CartSidebar: React.FC<CartSidebarProps> = ({ 
  cart, 
  onUpdateQuantity, 
  onRemove, 
  onClear,
  onCheckout,
  onAiAssist,
  aiSuggestion,
  isLoadingAi
}) => {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  return (
    <div className="flex flex-col h-full bg-white border-l border-slate-200 shadow-xl w-full md:w-[400px]">
      {/* Cart Header */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white z-10">
        <div className="flex items-center gap-2 text-slate-800">
          <ShoppingBag className="text-primary-600" />
          <h2 className="font-bold text-xl">Current Order</h2>
        </div>
        <div className="flex items-center gap-2">
           <button 
            onClick={onClear}
            className="text-xs font-medium text-slate-400 hover:text-red-500 transition-colors px-2 py-1"
            disabled={cart.length === 0}
          >
            Clear
          </button>
          <span className="bg-primary-100 text-primary-700 text-xs font-bold px-2 py-1 rounded-full">
            {cart.reduce((acc, item) => acc + item.quantity, 0)} Items
          </span>
        </div>
      </div>

      {/* Cart Items */}
      <div className="flex-grow overflow-y-auto p-4 space-y-4">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
            <ShoppingBag size={48} className="opacity-20" />
            <p className="text-sm font-medium">Your cart is empty</p>
            <p className="text-xs text-center max-w-[200px]">Select items from the menu to start a new order.</p>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors group">
              <img 
                src={item.image} 
                alt={item.name} 
                className="w-16 h-16 rounded-md object-cover border border-slate-100"
              />
              <div className="flex-grow min-w-0">
                <h4 className="font-semibold text-slate-800 truncate">{item.name}</h4>
                <p className="text-xs text-slate-500">${item.price.toFixed(2)}</p>
                <div className="flex items-center mt-2 gap-3">
                  <button 
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="font-bold text-slate-800">${(item.price * item.quantity).toFixed(2)}</span>
                <button 
                  onClick={() => onRemove(item.id)}
                  className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* AI Assistant Section */}
      <div className="px-4 py-2 bg-gradient-to-b from-transparent to-slate-50/50">
        <button 
          onClick={onAiAssist}
          disabled={cart.length === 0 || isLoadingAi}
          className={`
            w-full flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-medium transition-all
            ${aiSuggestion 
              ? 'bg-purple-50 text-purple-700 border border-purple-100' 
              : 'bg-white border border-slate-200 text-slate-600 hover:border-purple-300 hover:text-purple-600 hover:shadow-sm'}
          `}
        >
          <Sparkles size={16} className={isLoadingAi ? "animate-spin" : ""} />
          {isLoadingAi ? "Thinking..." : aiSuggestion ? "Refresh Insight" : "Ask AI for Upsell"}
        </button>
        
        {aiSuggestion && (
          <div className="mt-3 bg-purple-50 border border-purple-100 rounded-lg p-3 relative animate-fadeIn">
            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-purple-50 border-t border-l border-purple-100 rotate-45 transform"></div>
            <p className="text-xs text-purple-800 italic text-center">"{aiSuggestion.message}"</p>
          </div>
        )}
      </div>

      {/* Footer / Totals */}
      <div className="p-5 bg-white border-t border-slate-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm text-slate-500">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-500">
            <span>Tax (8%)</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-slate-800 pt-2 border-t border-slate-100">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
        <button 
          onClick={onCheckout}
          disabled={cart.length === 0}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all flex items-center justify-center gap-2"
        >
          <CreditCard size={20} />
          Charge ${total.toFixed(2)}
        </button>
      </div>
    </div>
  );
};