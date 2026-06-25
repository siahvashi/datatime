import { useMemo } from 'react';
import { InventoryItem } from '../types';
import { translations, Language } from '../utils/translations';
import { getDaysRemaining, getStatusColor } from '../utils/date';
import { FileDown, Printer, AlertTriangle, CalendarRange, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

interface ReportsViewProps {
  items: InventoryItem[];
  currentLang: Language;
}

export default function ReportsView({ items, currentLang }: ReportsViewProps) {
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';

  const activeItems = useMemo(() => {
    return items.filter(item => item.status === 'active');
  }, [items]);

  // Calculations for ranges
  const expiringToday = useMemo(() => {
    return activeItems.filter(item => getDaysRemaining(item.expiryDate) === 0);
  }, [activeItems]);

  const expiringIn7 = useMemo(() => {
    return activeItems.filter(item => {
      const days = getDaysRemaining(item.expiryDate);
      return days >= 1 && days <= 7;
    });
  }, [activeItems]);

  const expiringIn15 = useMemo(() => {
    return activeItems.filter(item => {
      const days = getDaysRemaining(item.expiryDate);
      return days >= 1 && days <= 15;
    });
  }, [activeItems]);

  const expiredItems = useMemo(() => {
    return activeItems.filter(item => getDaysRemaining(item.expiryDate) < 0);
  }, [activeItems]);

  // Distribution
  const categorySummary = useMemo(() => {
    const counts: Record<string, number> = {};
    activeItems.forEach(item => {
      counts[item.category] = (counts[item.category] || 0) + item.quantity;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [activeItems]);

  const locationSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    activeItems.forEach(item => {
      counts[item.location] = (counts[item.location] || 0) + item.quantity;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [activeItems]);

  // Export to CSV helper
  const handleExportCSV = () => {
    const headers = ['Product Name', 'Expiry Date', 'Days Remaining', 'Quantity', 'Category', 'Location', 'Status', 'Notes'];
    const rows = items.map(item => {
      const days = getDaysRemaining(item.expiryDate);
      return [
        `"${item.name.replace(/"/g, '""')}"`,
        item.expiryDate,
        days,
        item.quantity,
        `"${item.category}"`,
        `"${item.location}"`,
        item.status,
        `"${(item.notes || '').replace(/"/g, '""')}"`
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    // Create download trigger
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ShelfGuard_Inventory_Report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Printing the report
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`space-y-6 ${isRtl ? 'rtl text-right' : 'ltr text-left'}`}>
      
      {/* Action triggers */}
      <div className="flex gap-2 justify-end no-print">
        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-slate-200/50 dark:border-slate-800/40 cursor-pointer"
        >
          <FileDown className="w-4 h-4 text-emerald-500" />
          <span>{t.exportCSV}</span>
        </button>

        <button
          onClick={handlePrint}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>{t.printReport}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Expiry alerts breakdowns */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-50 dark:border-slate-800">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Expiry Schedule</h2>
          </div>

          <div className="space-y-4">
            
            {/* Expired items status line */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/20">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 bg-rose-500 rounded-full animate-pulse" />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{t.expired}</span>
              </div>
              <span className="text-sm font-bold text-rose-600 dark:text-rose-400">{expiredItems.length} items</span>
            </div>

            {/* Expiring today */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/20">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 bg-amber-500 rounded-full" />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Expiring Today</span>
              </div>
              <span className="text-sm font-bold text-amber-600 dark:text-amber-400">{expiringToday.length} items</span>
            </div>

            {/* Expiring in 7 days */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-yellow-50/50 dark:bg-yellow-950/10 border border-yellow-100 dark:border-yellow-900/20">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 bg-yellow-400 rounded-full" />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{t.expiringIn7}</span>
              </div>
              <span className="text-sm font-bold text-yellow-600 dark:text-yellow-400">{expiringIn7.length} items</span>
            </div>

            {/* Expiring in 15 days */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-blue-50/50 dark:bg-blue-950/10 border border-blue-100 dark:border-blue-900/20">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 bg-blue-400 rounded-full" />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{t.expiringIn15}</span>
              </div>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{expiringIn15.length} items</span>
            </div>

          </div>
        </div>

        {/* Categories Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-50 dark:border-slate-800">
            <CalendarRange className="w-5 h-5 text-indigo-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.distributionCategory} (Total stock)</h2>
          </div>

          <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
            {categorySummary.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noData}</p>
            ) : (
              categorySummary.map(([cat, total]) => (
                <div key={cat} className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                    <span>{cat}</span>
                  </span>
                  <span>{total} units</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Locations Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-50 dark:border-slate-800">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.distributionLocation} (Total stock)</h2>
          </div>

          <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
            {locationSummary.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noData}</p>
            ) : (
              locationSummary.map(([loc, total]) => (
                <div key={loc} className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full" />
                    <span>{loc}</span>
                  </span>
                  <span>{total} units</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Print Only View Format */}
        <div className="hidden print-report-table p-8 bg-white text-black space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold">{t.appName} - Inventory Summary</h1>
            <p className="text-xs text-gray-500 mt-1">Generated: {new Date().toLocaleDateString()}</p>
          </div>

          <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-bold text-gray-500 uppercase">Product Name</th>
                <th className="px-3 py-2 text-left text-xs font-bold text-gray-500 uppercase">Expiry Date</th>
                <th className="px-3 py-2 text-left text-xs font-bold text-gray-500 uppercase">Quantity</th>
                <th className="px-3 py-2 text-left text-xs font-bold text-gray-500 uppercase">Category</th>
                <th className="px-3 py-2 text-left text-xs font-bold text-gray-500 uppercase">Location</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 text-xs">
              {items.map(item => (
                <tr key={item.id}>
                  <td className="px-3 py-2 font-bold">{item.name}</td>
                  <td className="px-3 py-2">{item.expiryDate}</td>
                  <td className="px-3 py-2">{item.quantity}</td>
                  <td className="px-3 py-2">{item.category}</td>
                  <td className="px-3 py-2">{item.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
