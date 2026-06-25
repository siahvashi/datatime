import React, { useState } from 'react';
import { InventoryItem, ItemStatus } from '../types';
import { translations, Language } from '../utils/translations';
import { addDays, addMonths, addYears, getDaysRemaining, getStatusColor } from '../utils/date';
import { X, Check, Trash2, Copy, Archive, RefreshCw, Layers, MapPin, Hash, FileText, AlertTriangle, ShieldCheck, XCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductDetailModalProps {
  item: InventoryItem;
  currentLang: Language;
  categories: string[];
  locations: string[];
  onSave: (updatedItem: InventoryItem) => void;
  onDelete: (id: string) => void;
  onDuplicate: (item: InventoryItem) => void;
  onClose: () => void;
}

export default function ProductDetailModal({
  item,
  currentLang,
  categories,
  locations,
  onSave,
  onDelete,
  onDuplicate,
  onClose
}: ProductDetailModalProps) {
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';

  const [name, setName] = useState(item.name);
  const [expiryDate, setExpiryDate] = useState(item.expiryDate);
  const [quantity, setQuantity] = useState(item.quantity);
  const [category, setCategory] = useState(item.category);
  const [location, setLocation] = useState(item.location);
  const [notes, setNotes] = useState(item.notes || '');
  const [status, setStatus] = useState<ItemStatus>(item.status);
  const [photo, setPhoto] = useState(item.photo || '');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const applyDatePreset = (preset: 'today' | '7d' | '10d' | '15d' | '1m' | '3m' | '6m' | '1y') => {
    let finalDate = '';
    if (preset === 'today') finalDate = addDays(0);
    else if (preset === '7d') finalDate = addDays(7);
    else if (preset === '10d') finalDate = addDays(10);
    else if (preset === '15d') finalDate = addDays(15);
    else if (preset === '1m') finalDate = addMonths(1);
    else if (preset === '3m') finalDate = addMonths(3);
    else if (preset === '6m') finalDate = addMonths(6);
    else if (preset === '1y') finalDate = addYears(1);

    setExpiryDate(finalDate);
  };

  const handleSave = () => {
    if (!name.trim() || !expiryDate) {
      alert(t.fillAllFieldsError);
      return;
    }

    onSave({
      ...item,
      name: name.trim(),
      expiryDate,
      quantity,
      category,
      location,
      notes: notes.trim(),
      status,
      photo,
      updatedAt: new Date().toISOString()
    });
  };

  const handleDelete = () => {
    if (confirm("Delete this product permanently?")) {
      onDelete(item.id);
    }
  };

  const handleDuplicate = () => {
    onDuplicate(item);
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm ${isRtl ? 'rtl' : 'ltr'}`}>
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        
        {/* Header Bar */}
        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            {t.details}
          </h2>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition text-slate-500 hover:text-slate-800 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          
          <div className="flex flex-col sm:flex-row gap-5">
            
            {/* Image Block */}
            {(() => {
              const days = expiryDate ? getDaysRemaining(expiryDate) : 0;
              const color = getStatusColor(days, status);
              
              let borderClass = 'border-slate-200 dark:border-slate-800';
              let badgeBg = 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-350 border-slate-300/30';
              let badgeLabel = 'Unknown';
              let Icon = ShieldCheck;

              if (status === 'consumed') {
                badgeLabel = t.consumed;
                badgeBg = 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-300/30';
                Icon = Check;
              } else if (status === 'archived') {
                badgeLabel = t.archived;
                badgeBg = 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-300/30';
                Icon = Archive;
              } else {
                if (color === 'green') {
                  borderClass = 'border-emerald-500 ring-4 ring-emerald-500/15 shadow-emerald-500/10';
                  badgeBg = 'bg-emerald-500 text-white dark:bg-emerald-600 border-emerald-400/30';
                  badgeLabel = t.statusGreen;
                  Icon = ShieldCheck;
                } else if (color === 'orange') {
                  borderClass = 'border-amber-500 ring-4 ring-amber-500/15 shadow-amber-500/10';
                  badgeBg = 'bg-amber-500 text-white dark:bg-amber-600 border-amber-400/30';
                  badgeLabel = t.statusOrange;
                  Icon = AlertTriangle;
                } else if (color === 'red') {
                  borderClass = 'border-rose-500 ring-4 ring-rose-500/15 shadow-rose-500/10 animate-pulse';
                  badgeBg = 'bg-rose-500 text-white dark:bg-rose-600 border-rose-400/30';
                  badgeLabel = days === 0 ? 'Expires Today' : t.expiredLabel;
                  Icon = XCircle;
                }
              }

              return (
                <div className="sm:w-1/3 flex flex-col items-center">
                  <div className={`w-full aspect-square rounded-2xl border-2 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-center overflow-hidden relative shadow-md transition-all duration-300 ${borderClass}`}>
                    {photo ? (
                      <img 
                        src={photo} 
                        alt="Product" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className={`font-mono text-3xl uppercase font-extrabold tracking-widest transition-colors ${
                        color === 'green' ? 'text-emerald-500' :
                        color === 'orange' ? 'text-amber-500' :
                        color === 'red' ? 'text-rose-500 animate-pulse' :
                        'text-slate-400 dark:text-slate-600'
                      }`}>
                        {name.substring(0, 2) || "SG"}
                      </span>
                    )}

                    {/* Status Badge overlay on top of picture */}
                    <div className="absolute top-2 left-2 flex gap-1 items-center">
                      <span className={`px-2.5 py-1 text-[10px] font-black tracking-wider uppercase rounded-xl flex items-center gap-1 shadow-sm border ${badgeBg}`}>
                        <Icon className="w-3 h-3" />
                        <span>{badgeLabel}</span>
                      </span>
                    </div>
                  </div>

                  {/* Upload photo line */}
                  <label className="mt-3 text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline cursor-pointer flex items-center gap-1">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Upload new image</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileUpload} 
                      className="hidden" 
                    />
                  </label>

                  {photo && (
                    <button
                      onClick={() => setPhoto('')}
                      className="text-xs text-rose-500 hover:underline mt-1 font-medium cursor-pointer"
                    >
                      Remove image
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Inputs Block */}
            <div className="flex-1 space-y-4">
              
              {/* Product name */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">{t.productName} *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Expiry date */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">{t.expiryDate} *</label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                
                {/* Expiry Presets */}
                <div className="grid grid-cols-4 gap-1 mt-2">
                  <button
                    type="button"
                    onClick={() => applyDatePreset('today')}
                    className="py-1 px-0.5 text-[10px] font-semibold bg-rose-50 hover:bg-rose-100 text-rose-600 rounded border border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30 transition"
                  >
                    {t.todayBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyDatePreset('7d')}
                    className="py-1 px-0.5 text-[10px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-700 rounded border border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30 transition"
                  >
                    {t.plus7Days}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyDatePreset('15d')}
                    className="py-1 px-0.5 text-[10px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded border border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30 transition"
                  >
                    {t.plus15Days}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyDatePreset('3m')}
                    className="py-1 px-0.5 text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 transition"
                  >
                    {t.plus3Months}
                  </button>
                </div>
              </div>

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Quantity */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                <Hash className="w-3.5 h-3.5" />
                <span>{t.quantity}</span>
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                min="1"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                <span>{t.category}</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{t.location}</span>
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Status */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Status</label>
              <div className="flex gap-1 bg-slate-50 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-150 dark:border-slate-800">
                {[
                  { key: 'active', label: 'Active' },
                  { key: 'consumed', label: t.consumed },
                  { key: 'archived', label: t.archived },
                ].map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setStatus(st.key as ItemStatus)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      status === st.key
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                <span>{t.notes}</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none h-12"
              />
            </div>

          </div>

        </div>

        {/* Action Bar Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between gap-3">
          
          {/* Destructive / Secondary actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleDelete}
              className="px-3 py-2 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-rose-100/50 dark:border-rose-900/30 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.delete}</span>
            </button>

            <button
              onClick={handleDuplicate}
              className="px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{t.duplicate}</span>
            </button>
          </div>

          {/* Primary save / cancel actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-250 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition cursor-pointer"
            >
              {t.cancel}
            </button>

            <button
              onClick={handleSave}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{t.saveChanges}</span>
            </button>
          </div>

        </div>

      </motion.div>

    </div>
  );
}
