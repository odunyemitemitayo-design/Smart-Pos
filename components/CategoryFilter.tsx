
import React from 'react';
import { CategoryData } from '../types';

interface CategoryFilterProps {
  categories: CategoryData[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({ categories, selectedCategory, onSelectCategory }) => {
  // Combine 'All' with DB categories
  const displayCategories = [{ id: 'all', name: 'All' }, ...categories];

  return (
    <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
      {displayCategories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelectCategory(cat.name)}
          className={`
            px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200
            ${selectedCategory === cat.name 
              ? 'bg-primary-600 text-white shadow-md shadow-primary-500/30' 
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}
          `}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};
