
import React, { useState } from 'react';
import { CategoryData } from '../types';
import { Tag, Plus, Pencil, Trash2, Save, X, LayoutGrid } from 'lucide-react';

interface CategoryManagementProps {
  categories: CategoryData[];
  onAdd: (name: string, description: string) => void;
  onUpdate: (id: string, name: string, description: string) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

export const CategoryManagement: React.FC<CategoryManagementProps> = ({ 
  categories, 
  onAdd, 
  onUpdate, 
  onDelete, 
  onBack 
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onUpdate(editingId, formData.name, formData.description);
      setEditingId(null);
    } else {
      onAdd(formData.name, formData.description);
      setIsAdding(false);
    }
    setFormData({ name: '', description: '' });
  };

  const startEdit = (c: CategoryData) => {
    setEditingId(c.id);
    setFormData({ name: c.name, description: c.description || '' });
    setIsAdding(false);
  };

  const startAdd = () => {
    setFormData({ name: '', description: '' });
    setIsAdding(true);
    setEditingId(null);
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <div className="flex items-center justify-between px-8 pt-8 pb-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            <LayoutGrid className="text-primary-600" />
            Category Management
          </h2>
          <p className="text-slate-500 mt-1">Organize your products into groups.</p>
        </div>
        <div className="flex gap-2">
          <button 
             onClick={onBack}
             className="text-slate-500 hover:text-slate-700 font-medium px-4 py-2 hover:bg-slate-200/50 rounded-lg transition-colors"
          >
             Close
          </button>
          {!isAdding && !editingId && (
            <button 
              onClick={startAdd}
              className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-primary-500/20"
            >
              <Plus size={18} />
              Add Category
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8">
        
        {/* Form Area */}
        {(isAdding || editingId) && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6 animate-in slide-in-from-top-2">
             <h3 className="font-bold text-slate-800 mb-4">{editingId ? 'Edit Category' : 'New Category'}</h3>
             <form onSubmit={handleSubmit} className="flex gap-4 items-end">
                <div className="flex-1">
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Name</label>
                   <input 
                     required
                     value={formData.name}
                     onChange={e => setFormData({...formData, name: e.target.value})}
                     placeholder="e.g. Beverages"
                     className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-primary-500 outline-none"
                   />
                </div>
                <div className="flex-[2]">
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                   <input 
                     value={formData.description}
                     onChange={e => setFormData({...formData, description: e.target.value})}
                     placeholder="e.g. Drinks and Juices"
                     className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-primary-500 outline-none"
                   />
                </div>
                <div className="flex gap-2">
                   <button 
                      type="button" 
                      onClick={() => { setIsAdding(false); setEditingId(null); }}
                      className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-lg"
                   >
                      <X size={20} />
                   </button>
                   <button 
                      type="submit"
                      className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold flex items-center gap-2"
                   >
                      <Save size={18} />
                      Save
                   </button>
                </div>
             </form>
          </div>
        )}

        {/* List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map(c => (
            <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow group relative">
               <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => startEdit(c)}
                    className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-primary-50 hover:text-primary-600"
                  >
                     <Pencil size={16} />
                  </button>
                  <button 
                    onClick={() => {
                        if(window.confirm('Delete this category?')) onDelete(c.id);
                    }}
                    className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-red-50 hover:text-red-600"
                  >
                     <Trash2 size={16} />
                  </button>
               </div>

               <div className="mb-4 p-3 bg-purple-50 text-purple-600 rounded-lg w-fit">
                  <Tag size={24} />
               </div>

               <h3 className="font-bold text-xl text-slate-800 mb-2">{c.name}</h3>
               
               <p className="text-slate-500 text-sm italic">
                  {c.description || 'No description provided.'}
               </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
