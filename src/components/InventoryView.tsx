import { useState, useMemo } from 'react';
import { InventoryItem, SortOption, FilterStatus } from '../types';
import { translations, Language } from '../utils/translations';
import { getDaysRemaining, getStatusColor } from '../utils/date';
import { Search, Filter, SlidersHorizontal, Eye, ShieldCheck, AlertTriangle, XCircle, Trash2, Archive, Check, ArrowUpDown, RefreshCw, Layers, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InventoryViewProps {
  items: InventoryItem[];
  currentLang: Language;
  categories: string[];
  locations: string[];
  onEditItem: (item: InventoryItem) => void;
  onQuickStatusChange: (id: string, newStatus: 'active' | 'consumed' | 'archived') => void;
}

export default function InventoryView({
  items,
  currentLang,
  categories,
  locations,
  onEditItem,
  onQuickStatusChange
}: InventoryViewProps) {
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('expiryNearest');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [quantityFilter, setQuantityFilter] = useState<'all' | 'low' | 'high'>('all');

  // Filter & Sort Logic
  const processedItems = useMemo(() => {
    let result = [...items];

    // Search query
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(item => item.name.toLowerCase().includes(q));
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(item => item.category === selectedCategory);
    }

    // Location filter
    if (selectedLocation !== 'all') {
      result = result.filter(item => item.location === selectedLocation);
    }

    // Quantity filter
    if (quantityFilter === 'low') {
      result = result.filter(item => item.quantity <= 3);
    } else if (quantityFilter === 'high') {
      result = result.filter(item => item.quantity >= 10);
    }

    // Status filter
    if (filterStatus === 'consumed') {
      result = result.filter(item => item.status === 'consumed');
    } else if (filterStatus === 'archived') {
      result = result.filter(item => item.status === 'archived');
    } else {
      // For active item states: safe, expiring soon, expired, or all active
      result = result.filter(item => item.status === 'active');
      
      if (filterStatus === 'safe') {
        result = result.filter(item => getDaysRemaining(item.expiryDate) > 15);
      } else if (filterStatus === 'expiringSoon') {
        result = result.filter(item => {
          const days = getDaysRemaining(item.expiryDate);
          return days >= 1 && days <= 15;
        });
      } else if (filterStatus === 'expired') {
        result = result.filter(item => getDaysRemaining(item.expiryDate) <= 0);
      }
    }

    // Sort items
    result.sort((a, b) => {
      const daysA = getDaysRemaining(a.expiryDate);
      const daysB = getDaysRemaining(b.expiryDate);

      switch (sortBy) {
        case 'expiryNearest':
          return daysA - daysB;
        case 'expiryFurthest':
          return daysB - daysA;
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'nameAZ':
          return a.name.localeCompare(b.name);
        case 'nameZA':
          return b.name.localeCompare(a.name);
        case 'quantityHigh':
          return b.quantity - a.quantity;
        case 'quantityLow':
          return a.quantity - b.quantity;
        default:
          return 0;
      }
    });

    return result;
  }, [items, search, filterStatus, selectedCategory, selectedLocation, sortBy, quantityFilter]);

  return (
    <div className={`space-y-6 ${isRtl ? 'rtl' : 'ltr'}`}>
      
      {/* Search & Main Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute inset-y-0 left-3 my-auto w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex gap-2">
          {/* Toggle Advanced Filters */}
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`px-3.5 py-2.5 rounded-xl border flex items-center gap-2 text-xs font-semibold transition cursor-pointer ${
              showAdvancedFilters || selectedCategory !== 'all' || selectedLocation !== 'all' || quantityFilter !== 'all'
                ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
          </button>

          {/* Sort Menu */}
          <div className="relative flex items-center">
            <ArrowUpDown className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="pl-9 pr-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none cursor-pointer"
            >
              <option value="expiryNearest">{t.expiryNearest}</option>
              <option value="expiryFurthest">{t.expiryFurthest}</option>
              <option value="newest">{t.newest}</option>
              <option value="oldest">{t.oldest}</option>
              <option value="nameAZ">{t.nameAZ}</option>
              <option value="nameZA">Name: Z - A</option>
              <option value="quantityHigh">{t.quantityHigh}</option>
              <option value="quantityLow">{t.quantityLow}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Advanced Filters Drawer Panel */}
      {showAdvancedFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-150 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {/* Category Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.category}</span>
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.location}</span>
            </label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Locations</option>
              {locations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* Quantity filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Quantity Threshold
            </label>
            <select
              value={quantityFilter}
              onChange={(e) => setQuantityFilter(e.target.value as 'all' | 'low' | 'high')}
              className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Quantities</option>
              <option value="low">Low Stock (≤ 3 items)</option>
              <option value="high">High Stock (≥ 10 items)</option>
            </select>
          </div>
        </motion.div>
      )}

      {/* Main Status Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none border-b border-slate-100 dark:border-slate-800">
        {[
          { key: 'all', label: t.all },
          { key: 'safe', label: t.safe },
          { key: 'expiringSoon', label: t.soonExpiring },
          { key: 'expired', label: t.expiredStatus },
          { key: 'consumed', label: t.consumed },
          { key: 'archived', label: t.archived },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key as FilterStatus)}
            className={`px-3.5 py-2 rounded-t-xl text-xs font-bold transition whitespace-nowrap border-b-2 flex-shrink-0 cursor-pointer ${
              filterStatus === tab.key
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Results Count Label */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Found {processedItems.length} products</span>
      </div>

      {/* Grid of Inventory Cards */}
      {processedItems.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-950/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          <SlidersHorizontal className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No products found match the current filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          <AnimatePresence mode="popLayout">
            {processedItems.map((item) => {
              const days = getDaysRemaining(item.expiryDate);
              const color = getStatusColor(days, item.status);
              
              // Define styling according to status color
              let badgeColor = '';
              let cardBorder = '';
              let photoBorder = '';
              if (color === 'green') {
                badgeColor = 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 border-emerald-500/20';
                cardBorder = 'border-emerald-500/20 dark:border-emerald-500/10 hover:border-emerald-500 dark:hover:border-emerald-500 hover:shadow-emerald-500/5 hover:ring-2 hover:ring-emerald-500/10';
                photoBorder = 'border-b-4 border-emerald-500';
              } else if (color === 'orange') {
                badgeColor = 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400 border-amber-500/20';
                cardBorder = 'border-amber-500/20 dark:border-amber-500/10 hover:border-amber-500 dark:hover:border-amber-500 hover:shadow-amber-500/5 hover:ring-2 hover:ring-amber-500/10';
                photoBorder = 'border-b-4 border-amber-500';
              } else if (color === 'red') {
                badgeColor = 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 border-rose-500/20';
                cardBorder = 'border-rose-500/30 dark:border-rose-500/10 hover:border-rose-500 dark:hover:border-rose-500 hover:shadow-rose-500/5 hover:ring-2 hover:ring-rose-500/10';
                photoBorder = 'border-b-4 border-rose-500';
              } else {
                badgeColor = 'bg-slate-100 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400 border-slate-200/50';
                cardBorder = 'border-slate-200 dark:border-slate-800/80 hover:border-slate-400 dark:hover:border-slate-600';
                photoBorder = 'border-b border-slate-100 dark:border-slate-800';
              }

              return (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition duration-300 ${cardBorder}`}
                >
                  
                  {/* Photo & Badge */}
                  <div className={`relative aspect-[4/3] bg-slate-50 dark:bg-slate-950 flex items-center justify-center overflow-hidden transition-all duration-300 ${photoBorder}`}>
                    {item.photo ? (
                      <img
                        src={item.photo}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-100 dark:bg-slate-800/50 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
                        <span className={`text-4xl font-bold uppercase select-none tracking-widest opacity-35 transition-colors ${
                          color === 'green' ? 'text-emerald-500 opacity-60' :
                          color === 'orange' ? 'text-amber-500 opacity-60' :
                          color === 'red' ? 'text-rose-500 opacity-60' :
                          ''
                        }`}>
                          {item.name.substring(0, 2)}
                        </span>
                      </div>
                    )}

                    {/* Left corner days remaining / status badge */}
                    <div className="absolute top-3 left-3 flex gap-1.5 flex-col items-start">
                      <span className={`px-2.5 py-1 text-[11px] font-extrabold tracking-wide uppercase rounded-xl flex items-center gap-1 shadow-sm border ${badgeColor}`}>
                        {color === 'green' && <ShieldCheck className="w-3.5 h-3.5" />}
                        {color === 'orange' && <AlertTriangle className="w-3.5 h-3.5" />}
                        {color === 'red' && <XCircle className="w-3.5 h-3.5 animate-pulse" />}
                        {item.status === 'consumed' && <span>{t.consumed}</span>}
                        {item.status === 'archived' && <span>{t.archived}</span>}
                        {item.status === 'active' && (
                          <span>
                            {color === 'green' && t.statusGreen}
                            {color === 'orange' && t.statusOrange}
                            {color === 'red' && (days === 0 ? 'Today' : t.expiredLabel)}
                          </span>
                        )}
                      </span>
                    </div>

                    {/* Details modal launcher button */}
                    <button
                      onClick={() => onEditItem(item)}
                      className="absolute top-3 right-3 p-2 bg-slate-950/60 hover:bg-slate-950/80 text-white rounded-full transition cursor-pointer"
                      title={t.details}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Body Details */}
                  <div className="p-3 sm:p-4 space-y-1.5 sm:space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <h3 
                          onClick={() => onEditItem(item)}
                          className="font-bold text-sm text-slate-800 dark:text-white truncate cursor-pointer hover:underline"
                        >
                          {item.name}
                        </h3>
                        <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300">
                          x{item.quantity}
                        </span>
                      </div>

                      {/* Expiry line */}
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-between">
                        <span>{t.expiryDate}:</span>
                        <span className="font-mono text-slate-800 dark:text-slate-200">{item.expiryDate}</span>
                      </p>

                      {/* Category & Location metadata tags */}
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        <span className="px-2 py-0.5 bg-slate-50 dark:bg-slate-800/50 text-[10px] text-slate-500 dark:text-slate-400 rounded font-medium border border-slate-100 dark:border-slate-800/30 truncate max-w-[100px]">
                          {item.category}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-50 dark:bg-slate-800/50 text-[10px] text-slate-500 dark:text-slate-400 rounded font-medium border border-slate-100 dark:border-slate-800/30 truncate max-w-[100px]">
                          {item.location}
                        </span>
                      </div>
                    </div>

                    {/* Expiry Alert Bar */}
                    <div className="pt-2 border-t border-slate-50 dark:border-slate-800/60 flex items-center justify-between text-xs mt-3">
                      <span className="font-medium text-slate-500">
                        {item.status === 'active' && (
                          days < 0 
                            ? `${Math.abs(days)}d expired` 
                            : days === 0 
                              ? t.expiresTodayLabel 
                              : `${days}d left`
                        )}
                        {item.status !== 'active' && '--'}
                      </span>

                      {/* Rapid Status Actions */}
                      <div className="flex gap-1.5">
                        {item.status === 'active' ? (
                          <>
                            <button
                              onClick={() => onQuickStatusChange(item.id, 'consumed')}
                              title={t.markConsumed}
                              className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 text-emerald-600 dark:text-emerald-400 transition"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onQuickStatusChange(item.id, 'archived')}
                              title={t.markArchived}
                              className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-500 dark:text-slate-400 transition"
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => onQuickStatusChange(item.id, 'active')}
                            title={t.markActive}
                            className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-400 transition"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                  </div>

                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

    </div>
  );
}
