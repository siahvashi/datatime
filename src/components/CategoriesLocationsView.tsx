import React, { useState } from 'react';
import { translations, Language } from '../utils/translations';
import { CustomCategory, CustomLocation } from '../types';
import { Layers, MapPin, Plus, Trash2, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

interface CategoriesLocationsViewProps {
  currentLang: Language;
  customCategories: CustomCategory[];
  customLocations: CustomLocation[];
  defaultCategories: string[];
  defaultLocations: string[];
  onAddCategory: (name: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddLocation: (name: string) => void;
  onDeleteLocation: (id: string) => void;
}

export default function CategoriesLocationsView({
  currentLang,
  customCategories,
  customLocations,
  defaultCategories,
  defaultLocations,
  onAddCategory,
  onDeleteCategory,
  onAddLocation,
  onDeleteLocation
}: CategoriesLocationsViewProps) {
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';

  const [newCat, setNewCat] = useState('');
  const [newLoc, setNewLoc] = useState('');

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    onAddCategory(newCat.trim());
    setNewCat('');
  };

  const handleAddLoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLoc.trim()) return;
    onAddLocation(newLoc.trim());
    setNewLoc('');
  };

  return (
    <div className={`space-y-6 ${isRtl ? 'rtl text-right' : 'ltr text-left'}`}>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Categories Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-50 dark:border-slate-800">
            <Layers className="w-5 h-5 text-emerald-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.customCategories}
            </h2>
          </div>

          {/* Quick Add category form */}
          <form onSubmit={handleAddCat} className="flex gap-2">
            <input
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="e.g. Dairy, Spices..."
              className="flex-1 px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addBtn}</span>
            </button>
          </form>

          {/* Categories list */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Default Categories (System):</p>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {defaultCategories.map((cat) => (
                <span 
                  key={cat}
                  className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg border border-slate-100 dark:border-slate-800/60 font-medium"
                >
                  {cat}
                </span>
              ))}
            </div>

            {customCategories.length > 0 && (
              <>
                <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-4 mb-2">Custom Categories:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {customCategories.map((cat) => (
                    <div 
                      key={cat.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-50/60 dark:bg-slate-850/30 border border-slate-100 dark:border-slate-800/60"
                    >
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{cat.name}</span>
                      <button
                        onClick={() => onDeleteCategory(cat.id)}
                        className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

        </div>

        {/* Locations Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-50 dark:border-slate-800">
            <MapPin className="w-5 h-5 text-indigo-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.customLocations}
            </h2>
          </div>

          {/* Quick Add location form */}
          <form onSubmit={handleAddLoc} className="flex gap-2">
            <input
              type="text"
              value={newLoc}
              onChange={(e) => setNewLoc(e.target.value)}
              placeholder="e.g. Back shelf, Drawer 3..."
              className="flex-1 px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addBtn}</span>
            </button>
          </form>

          {/* Locations list */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Default Locations (System):</p>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {defaultLocations.map((loc) => (
                <span 
                  key={loc}
                  className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg border border-slate-100 dark:border-slate-800/60 font-medium"
                >
                  {loc}
                </span>
              ))}
            </div>

            {customLocations.length > 0 && (
              <>
                <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-4 mb-2">Custom Locations:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {customLocations.map((loc) => (
                    <div 
                      key={loc.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-50/60 dark:bg-slate-850/30 border border-slate-100 dark:border-slate-800/60"
                    >
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{loc.name}</span>
                      <button
                        onClick={() => onDeleteLocation(loc.id)}
                        className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
