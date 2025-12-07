import React from 'react';
import { Article, FetchStatus } from '../types';
import { NewsCard } from './NewsCard';
import { AlertCircle, Loader2, RefreshCw, ChevronDown } from 'lucide-react';

interface PanelProps {
  title: string;
  icon: React.ReactNode;
  articles: Article[];
  status: FetchStatus;
  error?: string;
  bgColorClass: string;
  borderColorClass: string;
  selectedIds: Set<string>;
  onToggleItem: (id: string) => void;
  onSelectAll: () => void;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  months: { value: string; label: string }[];
  selectedYear: number;
  onYearChange: (year: number) => void;
  years: number[];
  selectedLocation: string;
  onLocationChange: (location: string) => void;
  locations: string[];
  onRefresh: () => void;
  lastUpdated?: Date;
}

export const Panel: React.FC<PanelProps> = ({ 
  title, 
  icon, 
  articles, 
  status, 
  error,
  bgColorClass,
  borderColorClass,
  selectedIds,
  onToggleItem,
  onSelectAll,
  selectedMonth,
  onMonthChange,
  months,
  selectedYear,
  onYearChange,
  years,
  selectedLocation,
  onLocationChange,
  locations,
  onRefresh,
  lastUpdated
}) => {
  const isAllSelected = articles.length > 0 && articles.every(a => selectedIds.has(a.id));
  const isIndeterminate = articles.some(a => selectedIds.has(a.id)) && !isAllSelected;

  const handleArticleJump = (articleId: string) => {
    if (!articleId) return;
    const element = document.getElementById(`article-${articleId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className={`flex flex-col h-full rounded-xl overflow-hidden bg-gray-50 dark:bg-slate-800/50 border ${borderColorClass} shadow-sm`}>
      {/* Header Section */}
      <div className={`px-4 sm:px-6 py-4 ${bgColorClass} border-b ${borderColorClass} flex flex-col gap-3`}>
        
        {/* Row 1: Title & Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Header Checkbox */}
            <div className="flex items-center justify-center pt-0.5">
                <input 
                    type="checkbox"
                    disabled={articles.length === 0}
                    checked={isAllSelected}
                    ref={input => {
                        if (input) input.indeterminate = isIndeterminate;
                    }}
                    onChange={onSelectAll}
                    className="w-5 h-5 text-blue-600 bg-gray-100 dark:bg-slate-600 border-gray-300 dark:border-slate-500 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 cursor-pointer disabled:opacity-50"
                />
            </div>
            
            <div className="p-2 bg-white bg-opacity-60 dark:bg-slate-900/30 rounded-lg text-gray-800 hidden md:block shadow-sm">
              {icon}
            </div>
            
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-slate-200 tracking-tight">{title}</h2>
          </div>

          {/* Refresh Controls */}
          <div className="flex items-center gap-2">
            {lastUpdated && status !== 'loading' && (
              <span className="text-xs text-gray-400 dark:text-slate-500 font-medium hidden sm:block">
                Updated: {lastUpdated.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </span>
            )}
            <button
              onClick={onRefresh}
              disabled={status === 'loading'}
              className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/50 rounded-md transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              title="Refresh this panel"
            >
              {status === 'loading' 
                ? <Loader2 size={18} className="animate-spin" />
                : <RefreshCw size={18} />
              }
            </button>
          </div>
        </div>

        {/* Row 2: Filters (Year / Month / Location) */}
        <div className="flex flex-wrap items-center gap-2 pl-0 md:pl-[3.25rem]">
           {/* Year Selector */}
           <div className="relative">
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(parseInt(e.target.value))}
              onClick={(e) => e.stopPropagation()}
              className="appearance-none py-1.5 pl-3 pr-8 text-sm font-semibold text-gray-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-gray-300/80 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:bg-white hover:border-gray-400 dark:hover:border-slate-500 transition-colors w-24"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-slate-400">
               <ChevronDown className="h-4 w-4" />
            </div>
           </div>

           {/* Month Selector */}
           <div className="relative min-w-[140px]">
            <select
              value={selectedMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="appearance-none w-full py-1.5 pl-3 pr-8 text-sm font-medium text-gray-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-gray-300/80 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:bg-white hover:border-gray-400 dark:hover:border-slate-500 transition-colors"
            >
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-slate-400">
               <ChevronDown className="h-4 w-4" />
            </div>
           </div>

           {/* Location Selector */}
           <div className="relative min-w-[120px]">
            <select
              value={selectedLocation}
              onChange={(e) => onLocationChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="appearance-none w-full py-1.5 pl-3 pr-8 text-sm font-medium text-gray-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-gray-300/80 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:bg-white hover:border-gray-400 dark:hover:border-slate-500 transition-colors"
            >
              {locations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-slate-400">
               <ChevronDown className="h-4 w-4" />
            </div>
           </div>
        </div>

        {/* Row 3: Headline Quick Jump */}
        <div className="pl-0 md:pl-[3.25rem] w-full mt-1">
          <div className="relative w-full">
            <select
              onChange={(e) => handleArticleJump(e.target.value)}
              disabled={articles.length === 0}
              className="appearance-none w-full py-1.5 pl-3 pr-8 text-sm text-gray-600 dark:text-slate-300 bg-white/50 dark:bg-slate-700/50 border border-gray-300/60 dark:border-slate-600/80 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:bg-white dark:hover:bg-slate-700 hover:border-gray-400 dark:hover:border-slate-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              defaultValue=""
            >
              <option value="" disabled>
                {articles.length === 0 ? "No articles loaded..." : "Quick Jump: Select a headline..."}
              </option>
              {articles.map((article) => {
                const headlineText = article.headline.length > 70 
                  ? article.headline.substring(0, 70) + '...' 
                  : article.headline;
                return (
                  <option key={article.id} value={article.id}>
                    {`[${article.date}] ${headlineText}`}
                  </option>
                );
              })}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 dark:text-slate-400">
               <ChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar relative">
        
        {/* Error State */}
        {status === 'error' && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 rounded-lg p-4 flex items-start gap-3 text-red-700 dark:text-red-400 mb-4 animate-fadeIn">
            <AlertCircle className="flex-shrink-0 mt-0.5" size={18} />
            <div>
              <p className="font-semibold text-sm">Failed to load news</p>
              <p className="text-xs mt-1 opacity-90">{error || "Could not fetch latest articles. Please try refreshing."}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {status === 'success' && articles.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400 dark:text-slate-500 text-center">
            <RefreshCw size={32} className="mb-2 opacity-20" />
            <p className="text-sm">No news found for this period.</p>
          </div>
        )}
        
        {/* List */}
        <div className="space-y-4 pb-12">
          {articles.map((article) => (
            <NewsCard 
                key={article.id} 
                article={article} 
                isSelected={selectedIds.has(article.id)}
                onToggle={onToggleItem}
            />
          ))}
        </div>
        
        {/* Loading Overlay (Initial) */}
        {status === 'loading' && articles.length === 0 && (
          <div className="absolute inset-0 bg-gray-50/80 dark:bg-slate-800/80 backdrop-blur-sm flex items-center justify-center z-10">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-blue-600 dark:text-blue-400" size={32} />
              <p className="text-sm font-medium text-gray-500 dark:text-slate-400">Searching {selectedLocation} news...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};