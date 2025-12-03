
import React, { useEffect, useState } from 'react';
import { CheckCircle, X, Printer, ArrowRight } from 'lucide-react';
import { CartItem } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  cart: CartItem[];
  onProcessPayment?: (method: 'Cash' | 'Card') => string; // Returns Order ID
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, total, cart, onProcessPayment }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [date, setDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card'>('Card');

  useEffect(() => {
    if (isOpen) {
      setIsProcessing(false);
      setIsSuccess(false);
      setOrderId('');
      setDate('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePayment = () => {
    setIsProcessing(true);
    
    // Simulate API latency then process
    setTimeout(() => {
      let newOrderId = 'ORD-0000';
      if (onProcessPayment) {
         newOrderId = onProcessPayment(paymentMethod);
      }
      setOrderId(newOrderId);
      setDate(new Date().toLocaleString());
      setIsProcessing(false);
      setIsSuccess(true);
    }, 1500);
  };

  const subtotal = total / 1.08;
  const tax = total - subtotal;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100 max-h-[90vh] flex flex-col">
        {!isSuccess ? (
          <>
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white z-10">
              <h3 className="text-lg font-bold text-slate-800">Complete Payment</h3>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 flex flex-col items-center overflow-y-auto">
              <div className="text-center mb-8">
                <p className="text-slate-500 text-sm mb-1">Total Amount</p>
                <p className="text-4xl font-extrabold text-slate-900">${total.toFixed(2)}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full mb-6">
                <button 
                   onClick={() => setPaymentMethod('Card')}
                   className={`flex flex-col items-center justify-center p-4 border rounded-xl transition-all focus:outline-none ${paymentMethod === 'Card' ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-500 ring-offset-2' : 'border-slate-200 hover:border-primary-500 hover:bg-primary-50 text-slate-600'}`}
                >
                    <span className="font-bold">Card</span>
                    <span className="text-xs opacity-70 mt-1">Credit / Debit</span>
                </button>
                 <button 
                   onClick={() => setPaymentMethod('Cash')}
                   className={`flex flex-col items-center justify-center p-4 border rounded-xl transition-all focus:outline-none ${paymentMethod === 'Cash' ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-500 ring-offset-2' : 'border-slate-200 hover:border-primary-500 hover:bg-primary-50 text-slate-600'}`}
                >
                    <span className="font-bold">Cash</span>
                     <span className="text-xs opacity-70 mt-1">Manual Entry</span>
                </button>
              </div>

              <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 disabled:opacity-70 transition-all flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  `Pay with ${paymentMethod}`
                )}
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col h-full bg-slate-50">
            {/* Success Header */}
             <div className="bg-emerald-500 text-white p-6 text-center shadow-md z-10 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-white/10 transform -skew-y-3 origin-top-left"></div>
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-2 backdrop-blur-sm">
                        <CheckCircle size={28} className="text-white" />
                    </div>
                    <h3 className="text-xl font-bold">Payment Successful!</h3>
                </div>
             </div>

             {/* Digital Receipt */}
             <div className="flex-1 overflow-y-auto p-4">
                <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-100 relative mx-2 mb-4 receipt-tear">
                    {/* Store Info */}
                    <div className="text-center border-b border-dashed border-slate-200 pb-4 mb-4">
                        <h4 className="font-bold text-slate-800 uppercase tracking-widest text-lg">Gemini POS</h4>
                        <p className="text-xs text-slate-500">123 AI Boulevard, Tech City</p>
                        <p className="text-xs text-slate-500">support@geminipos.com</p>
                    </div>

                    {/* Order Details */}
                    <div className="flex justify-between text-xs text-slate-500 mb-4">
                        <span>{date}</span>
                        <span>{orderId}</span>
                    </div>

                    {/* Items */}
                    <div className="space-y-3 mb-4">
                        {cart.map((item) => (
                            <div key={item.id} className="flex justify-between text-sm">
                                <div className="flex gap-2">
                                    <span className="font-bold w-4">{item.quantity}</span>
                                    <span className="text-slate-800 line-clamp-1">{item.name}</span>
                                </div>
                                <span className="text-slate-800 font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>

                    {/* Totals */}
                    <div className="border-t border-dashed border-slate-200 pt-4 space-y-1">
                        <div className="flex justify-between text-xs text-slate-500">
                            <span>Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-500">
                            <span>Tax (8%)</span>
                            <span>${tax.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between text-lg font-bold text-slate-900 mt-2">
                            <span>Total ({paymentMethod})</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Footer */}
                     <div className="text-center mt-6">
                        <p className="text-[10px] text-slate-400">Thank you for shopping with us!</p>
                        <BarcodeDisplay value={orderId} />
                    </div>
                </div>
             </div>

             {/* Actions */}
             <div className="p-4 bg-white border-t border-slate-200 flex gap-3 z-10">
                <button 
                    onClick={() => {}} 
                    className="flex-1 py-3 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors"
                >
                    <Printer size={18} />
                    Print
                </button>
                 <button 
                    onClick={onClose} 
                    className="flex-1 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 flex items-center justify-center gap-2 transition-colors"
                >
                    New Order
                    <ArrowRight size={18} />
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Simple visual mock for a barcode
const BarcodeDisplay = ({ value }: { value: string }) => (
    <div className="flex flex-col items-center mt-2 opacity-50">
        <div className="flex gap-[2px] h-8 items-end">
            {value.split('').map((char, i) => (
                <div 
                    key={i} 
                    className={`bg-slate-800 ${parseInt(char, 36) % 2 === 0 ? 'w-[1px]' : 'w-[3px]'} h-full`} 
                />
            ))}
             {/* Random fillers to make it look like a barcode */}
             <div className="w-[2px] h-full bg-slate-800" />
             <div className="w-[1px] h-full bg-slate-800" />
             <div className="w-[3px] h-full bg-slate-800" />
             <div className="w-[1px] h-full bg-slate-800" />
             <div className="w-[2px] h-full bg-slate-800" />
        </div>
        <span className="text-[9px] font-mono mt-1 tracking-widest">{value}</span>
    </div>
);
