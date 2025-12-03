import React from 'react';
import { Search, LayoutGrid, Store, MonitorPlay } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeView: 'pos' | 'management';
  onViewChange: (view: 'pos' | 'management') => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  searchQuery, 
  onSearchChange, 
  activeView, 
  onViewChange 
}) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="bg-primary-600 p-2 rounded-lg text-white shadow-primary-500/30 shadow-md">
            <LayoutGrid size={20} />
        </div>
        <h1 className="font-bold text-xl tracking-tight text-slate-800 hidden sm:block">
          Gemini<span className="text-primary-600">POS</span>
        </h1>
      </div>

      {/* Navigation Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-lg mx-4">
        <button 
          onClick={() => onViewChange('pos')}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
            activeView === 'pos' 
              ? 'bg-white text-primary-700 shadow-sm' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <MonitorPlay size={16} />
          Register
        </button>
        <button 
          onClick={() => onViewChange('management')}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
            activeView === 'management' 
              ? 'bg-white text-primary-700 shadow-sm' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Store size={16} />
          Back Office
        </button>
      </div>

      <div className="flex-1 max-w-md hidden md:block">
        {activeView === 'pos' && (
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={18} />
            <input 
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-slate-100 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition-all outline-none placeholder:text-slate-400"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 ml-4">
        <div className="text-right hidden md:block">
          <p className="text-xs font-medium text-slate-500">Store Manager</p>
          <p className="text-sm font-bold text-slate-800">Alex Doe</p>
        </div>
        <div className="h-9 w-9 bg-slate-200 rounded-full overflow-hidden border-2 border-white shadow-sm cursor-pointer">
             <img src="https://picsum.photos/100/100?random=user" alt="User" className="w-full h-full object-cover" />
        </div>
      </div>
    </header>
  );
};