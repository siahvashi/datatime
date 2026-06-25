import { translations, Language } from '../utils/translations';
import { BookOpen, AlertTriangle, Play, Smartphone, Laptop, CheckCircle2, ShieldCheck, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface HelpViewProps {
  currentLang: Language;
}

export default function HelpView({ currentLang }: HelpViewProps) {
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';

  return (
    <div className={`space-y-6 max-w-4xl mx-auto ${isRtl ? 'rtl text-right' : 'ltr text-left'}`}>
      
      {/* Introduction */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-50 dark:border-slate-800">
          <BookOpen className="w-5 h-5 text-emerald-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t.helpTitle}
          </h2>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.helpWelcome}
        </p>
      </div>

      {/* Grid of Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Colors Legend */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Automatic Color Coding Status</span>
          </h3>

          <div className="space-y-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/40">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span>{t.statusGreen}</span>
              </span>
              <span className="text-slate-400 font-medium">More than 15 days remaining</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/40">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span>{t.statusOrange}</span>
              </span>
              <span className="text-slate-400 font-medium">1 to 15 days remaining</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/40">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span>{t.statusRed}</span>
              </span>
              <span className="text-slate-400 font-medium">Expired or expires today</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/40">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-400" />
                <span>{t.statusGray}</span>
              </span>
              <span className="text-slate-400 font-medium">Archived or consumed</span>
            </div>
          </div>
        </div>

        {/* Rapid workflow guide */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Play className="w-4 h-4 text-emerald-500" />
            <span>Optimized Rapid Warehouse Workflow</span>
          </h3>
          
          <div className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <p>{t.helpStep1}</p>
            <p>{t.helpStep2}</p>
          </div>
        </div>

      </div>

      {/* Database details and PWA instructions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Storage Details */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-indigo-500" />
            <span>Privacy & Storage Engine</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {t.helpIndexedDB}
          </p>
          <p className="text-xs text-amber-600 dark:text-amber-400 leading-relaxed bg-amber-55/10 p-2.5 rounded-xl border border-amber-100/30 font-medium">
            Remember: clearing app/browser data can delete your database. Backup regularly!
          </p>
        </div>

        {/* PWA instructions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-indigo-500" />
            <span>Install as Mobile/Desktop App (PWA)</span>
          </h3>

          <div className="space-y-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <div className="flex items-start gap-2">
              <Smartphone className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-700 dark:text-slate-300">On iOS (Safari):</p>
                <p>Tap Share button (square with arrow) at the bottom, then choose "Add to Home Screen".</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Smartphone className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-700 dark:text-slate-300">On Android (Chrome):</p>
                <p>Tap the three-dot menu button at the top-right corner, then select "Install App" or "Add to Home Screen".</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Laptop className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-700 dark:text-slate-300">On Desktop (Chrome/Edge):</p>
                <p>Click the install icon (computer with down arrow) directly in the right side of the address bar.</p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
