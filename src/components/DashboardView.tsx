import { InventoryItem } from '../types';
import { translations, Language } from '../utils/translations';
import { getDaysRemaining, getStatusColor } from '../utils/date';
import { Box, CheckCircle, AlertTriangle, XCircle, Archive, ClipboardList, Check, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardViewProps {
  items: InventoryItem[];
  currentLang: Language;
  onEditItem: (item: InventoryItem) => void;
  onQuickStatusChange: (id: string, newStatus: 'active' | 'consumed' | 'archived') => void;
  onNavigateToTab: (tab: string) => void;
}

export default function DashboardView({
  items,
  currentLang,
  onEditItem,
  onQuickStatusChange,
  onNavigateToTab
}: DashboardViewProps) {
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';

  // Compute stats
  const activeItems = items.filter(item => item.status === 'active');
  const consumedItems = items.filter(item => item.status === 'consumed');
  const archivedItems = items.filter(item => item.status === 'archived');

  let totalCount = items.length;
  let safeCount = 0;
  let soonCount = 0;
  let expiredCount = 0;

  activeItems.forEach(item => {
    const days = getDaysRemaining(item.expiryDate);
    const color = getStatusColor(days, 'active');
    if (color === 'green') safeCount++;
    else if (color === 'orange') soonCount++;
    else if (color === 'red') expiredCount++;
  });

  // Today's priority list: Expired items and items expiring within 3 days
  const priorityList = activeItems
    .map(item => ({ ...item, days: getDaysRemaining(item.expiryDate) }))
    .filter(item => item.days <= 3)
    .sort((a, b) => a.days - b.days);

  // Distribution calculations
  const categoryCounts: Record<string, number> = {};
  const locationCounts: Record<string, number> = {};

  activeItems.forEach(item => {
    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    locationCounts[item.location] = (locationCounts[item.location] || 0) + 1;
  });

  const sortedCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const sortedLocations = Object.entries(locationCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className={`space-y-6 ${isRtl ? 'rtl text-right' : 'ltr text-left'}`}>
      
      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
        
        {/* Total Items */}
        <div 
          onClick={() => onNavigateToTab('inventory')}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm cursor-pointer hover:border-emerald-500/30 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.totalProducts}</span>
            <Box className="w-5 h-5 text-slate-400 group-hover:text-emerald-500 transition" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{totalCount}</h3>
          </div>
        </div>

        {/* Safe Items */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.safeProducts}</span>
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{safeCount}</h3>
          </div>
        </div>

        {/* Expiring Soon */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.soonExpiring}</span>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400">{soonCount}</h3>
          </div>
        </div>

        {/* Expired Items */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.expired}</span>
            <XCircle className="w-5 h-5 text-rose-500" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-rose-600 dark:text-rose-400">{expiredCount}</h3>
          </div>
        </div>

        {/* Consumed / Archived */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 col-span-2 md:col-span-1 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.consumedArchived}</span>
            <Archive className="w-5 h-5 text-slate-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-300">
              {consumedItems.length + archivedItems.length}
            </h3>
            <span className="text-xs text-slate-400">
              ({consumedItems.length}c / {archivedItems.length}a)
            </span>
          </div>
        </div>

      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Priority List (Span 2) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-50 dark:border-slate-800">
            <ClipboardList className="w-5 h-5 text-rose-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.todayPriority}
            </h2>
            {priorityList.length > 0 && (
              <span className="px-2.5 py-0.5 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 rounded-full text-xs font-semibold">
                {priorityList.length}
              </span>
            )}
          </div>

          {priorityList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center space-y-2">
              <CheckCircle className="w-10 h-10 text-emerald-500/70" />
              <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                {t.noPriorityItems}
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {priorityList.map((item) => {
                const color = getStatusColor(item.days, 'active');
                
                let containerBorder = 'border-slate-100/50 dark:border-slate-800/60 hover:bg-slate-100/50 dark:hover:bg-slate-800/80';
                let photoBorder = 'border-slate-200/60 dark:border-slate-700';
                let fallbackStyle = 'bg-slate-200 dark:bg-slate-700 text-slate-500';

                if (color === 'red') {
                  containerBorder = 'border-rose-500/20 dark:border-rose-500/10 hover:border-rose-500/40 hover:bg-rose-500/[0.02] dark:hover:bg-rose-950/10';
                  photoBorder = 'border-2 border-rose-500 ring-2 ring-rose-500/10 animate-pulse';
                  fallbackStyle = 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-500/30';
                } else if (color === 'orange') {
                  containerBorder = 'border-amber-500/20 dark:border-amber-500/10 hover:border-amber-500/40 hover:bg-amber-500/[0.02] dark:hover:bg-amber-950/10';
                  photoBorder = 'border-2 border-amber-500 ring-2 ring-amber-500/10';
                  fallbackStyle = 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-500/30';
                }

                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border transition duration-300 ${containerBorder}`}
                  >
                    <div 
                      onClick={() => onEditItem(item)}
                      className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                    >
                      {item.photo ? (
                        <img
                          src={item.photo}
                          alt={item.name}
                          className={`w-12 h-12 rounded-xl object-cover transition-all duration-300 ${photoBorder}`}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xs font-bold uppercase transition-all duration-300 ${fallbackStyle}`}>
                          {item.name.substring(0, 2)}
                        </div>
                      )}
                      
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate">
                          {item.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium">Qty: {item.quantity}</span>
                          <span>•</span>
                          <span>{item.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                        color === 'red'
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                      }`}>
                        {item.days < 0 
                          ? `${t.expiredLabel} (${Math.abs(item.days)}d)` 
                          : item.days === 0 
                            ? t.expiresTodayLabel 
                            : `${item.days}d left`
                        }
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onQuickStatusChange(item.id, 'consumed')}
                          title={t.markConsumed}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 transition"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onQuickStatusChange(item.id, 'archived')}
                          title={t.markArchived}
                          className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Breakdown Progress Bars (Span 1) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-6">
          
          {/* Category breakdown */}
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-3 uppercase tracking-wider text-xs text-slate-400">
              {t.distributionCategory}
            </h3>
            {sortedCategories.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.noData}</p>
            ) : (
              <div className="space-y-2.5">
                {sortedCategories.map(([cat, count]) => {
                  const percentage = Math.round((count / activeItems.length) * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <span>{cat}</span>
                        <span>{count} ({percentage}%)</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Location breakdown */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-3 uppercase tracking-wider text-xs text-slate-400">
              {t.distributionLocation}
            </h3>
            {sortedLocations.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.noData}</p>
            ) : (
              <div className="space-y-2.5">
                {sortedLocations.map(([loc, count]) => {
                  const percentage = Math.round((count / activeItems.length) * 100);
                  return (
                    <div key={loc} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <span>{loc}</span>
                        <span>{count} ({percentage}%)</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
