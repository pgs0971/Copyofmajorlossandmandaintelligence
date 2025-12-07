import React, { useState, useEffect, useCallback } from 'react';
import { NewsState, Article } from './types';
import { fetchNewsArticles } from './services/geminiService';
import { Panel } from './components/Panel';
import { TrendingDown, Handshake, Info, Copy, FileText, Printer, Sun, Moon } from 'lucide-react';

type Theme = 'light' | 'dark';

// Helper to get the initial theme safely on the client
const getInitialTheme = (): Theme => {
  if (typeof window !== 'undefined' && window.localStorage) {
    const storedTheme = window.localStorage.getItem('theme');
    if (storedTheme === 'dark' || storedTheme === 'light') {
      return storedTheme;
    }
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  }
  return 'light'; // Default to light
};


const App: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const currentMonth = (new Date().getMonth() + 1).toString();
  
  // Theme State now initializes from localStorage/system preference
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  
  // Individual Panel Date & Location States
  const [lossYear, setLossYear] = useState<number>(currentYear);
  const [lossMonth, setLossMonth] = useState<string>(currentMonth);
  const [lossLocation, setLossLocation] = useState<string>('Worldwide');
  
  const [mergerYear, setMergerYear] = useState<number>(currentYear);
  const [mergerMonth, setMergerMonth] = useState<string>(currentMonth);
  const [mergerLocation, setMergerLocation] = useState<string>('Worldwide');

  // State for Data
  const [lossNews, setLossNews] = useState<NewsState>({ items: [], status: 'idle' });
  const [mergerNews, setMergerNews] = useState<NewsState>({ items: [], status: 'idle' });

  // State for Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Theme Toggle Effect - now saves the choice to localStorage
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };


  // Filter Options
  const years = [currentYear, currentYear - 1];
  const months = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];
  const locations = ['Worldwide', 'UK Only'];

  // Independent fetch functions
  const fetchLosses = useCallback(async (year: number, month: string, location: string) => {
    setLossNews(prev => ({ ...prev, status: 'loading', error: undefined }));
    try {
      const items = await fetchNewsArticles('loss', year, month, location);
      setLossNews({ items, status: 'success', lastUpdated: new Date() });
    } catch (err: any) {
      setLossNews(prev => ({ ...prev, status: 'error', error: err.message }));
    }
  }, []);

  const fetchMergers = useCallback(async (year: number, month: string, location: string) => {
    setMergerNews(prev => ({ ...prev, status: 'loading', error: undefined }));
    try {
      const items = await fetchNewsArticles('merger', year, month, location);
      setMergerNews({ items, status: 'success', lastUpdated: new Date() });
    } catch (err: any) {
      setMergerNews(prev => ({ ...prev, status: 'error', error: err.message }));
    }
  }, []);

  // Handlers for individual panel filter changes (which also trigger a refresh)
  const handleLossYearChange = (newYear: number) => {
    setLossYear(newYear);
    fetchLosses(newYear, lossMonth, lossLocation);
  };

  const handleLossMonthChange = (newMonth: string) => {
    setLossMonth(newMonth);
    fetchLosses(lossYear, newMonth, lossLocation);
  };

  const handleLossLocationChange = (newLocation: string) => {
    setLossLocation(newLocation);
    fetchLosses(lossYear, lossMonth, newLocation);
  };

  const handleMergerYearChange = (newYear: number) => {
    setMergerYear(newYear);
    fetchMergers(newYear, mergerMonth, mergerLocation);
  };

  const handleMergerMonthChange = (newMonth: string) => {
    setMergerMonth(newMonth);
    fetchMergers(mergerYear, newMonth, mergerLocation);
  };

  const handleMergerLocationChange = (newLocation: string) => {
    setMergerLocation(newLocation);
    fetchMergers(mergerYear, mergerMonth, newLocation);
  };

  // Handlers for manual refresh buttons
  const handleLossRefresh = () => fetchLosses(lossYear, lossMonth, lossLocation);
  const handleMergerRefresh = () => fetchMergers(mergerYear, mergerMonth, mergerLocation);

  // Initial load
  useEffect(() => {
    fetchLosses(lossYear, lossMonth, lossLocation);
    fetchMergers(mergerYear, mergerMonth, mergerLocation);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Selection Logic
  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const selectAll = (category: 'loss' | 'merger') => {
    const items = category === 'loss' ? lossNews.items : mergerNews.items;
    const allIds = items.map(i => i.id);
    const newSet = new Set(selectedIds);
    
    const allSelected = allIds.every(id => newSet.has(id));
    
    if (allSelected) {
      // Deselect all for this category
      allIds.forEach(id => newSet.delete(id));
    } else {
      // Select all for this category
      allIds.forEach(id => newSet.add(id));
    }
    setSelectedIds(newSet);
  };

  const getSelectedArticles = (): Article[] => {
    const allItems = [...lossNews.items, ...mergerNews.items];
    return allItems.filter(item => selectedIds.has(item.id));
  };

  const clearSelection = () => setSelectedIds(new Set());

  // Action Handlers
  const handleCopy = async () => {
    const articles = getSelectedArticles();
    if (articles.length === 0) return;

    // Create HTML representation for clipboard
    const htmlContent = `
      <html>
        <body>
          <h2>Major Loss & M&A Intelligence Report</h2>
          <p>Generated on ${new Date().toLocaleDateString()}</p>
          <hr/>
          ${articles.map(a => `
            <div style="margin-bottom: 20px;">
              <h3 style="margin-bottom: 5px;">${a.headline}</h3>
              <p style="color: #666; font-size: 0.9em;"><strong>Date:</strong> ${a.date} | <strong>Category:</strong> ${a.category === 'loss' ? 'Major Loss' : 'M&A'}</p>
              <p>${a.summary}</p>
              <p><a href="${a.url}">Read Full Story</a></p>
            </div>
          `).join('<hr/>')}
        </body>
      </html>
    `;

    const textContent = articles.map(a => 
      `${a.headline}\nDate: ${a.date}\nLink: ${a.url}\n\n${a.summary}\n`
    ).join('\n----------------------------------------\n\n');

    try {
      const blobHtml = new Blob([htmlContent], { type: 'text/html' });
      const blobText = new Blob([textContent], { type: 'text/plain' });
      
      const data = [new ClipboardItem({ 
        'text/html': blobHtml, 
        'text/plain': blobText 
      })];
      
      await navigator.clipboard.write(data);
      alert('Selected articles copied to clipboard!');
    } catch (err) {
      console.error('Copy failed', err);
      // Fallback for older browsers
      navigator.clipboard.writeText(textContent).then(() => alert('Copied text to clipboard!'));
    }
  };

  const handleDownloadWord = () => {
    const articles = getSelectedArticles();
    if (articles.length === 0) return;

    const content = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Major Loss & M&A Report</title>
        <style>
          body { font-family: Calibri, Arial, sans-serif; line-height: 1.5; }
          h1 { color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; }
          .article { margin-bottom: 30px; }
          .headline { font-size: 16pt; font-weight: bold; color: #111827; }
          .meta { color: #6b7280; font-size: 10pt; margin-bottom: 10px; }
          .summary { font-size: 11pt; color: #374151; }
          a { color: #2563eb; text-decoration: underline; }
        </style>
      </head>
      <body>
        <h1>Major Loss & M&A Intelligence Report</h1>
        <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
        <br/>
        ${articles.map(a => `
          <div class="article">
            <div class="headline">${a.headline}</div>
            <div class="meta">Date: ${a.date} &bull; Type: ${a.category === 'loss' ? 'Major Loss' : 'M&A'}</div>
            <div class="summary">${a.summary}</div>
            <br/>
            <a href="${a.url}">Full Source Link</a>
          </div>
          <hr/>
        `).join('')}
      </body>
      </html>
    `;

    const blob = new Blob([content], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Intelligence_Report_${new Date().toISOString().slice(0, 10)}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const articles = getSelectedArticles();
    if (articles.length === 0) return;

    // Open a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to print report.');
      return;
    }

    const content = `
      <html>
      <head>
        <title>Print Report</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; max-width: 800px; mx-auto; }
          h1 { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 30px; }
          .item { margin-bottom: 30px; page-break-inside: avoid; }
          .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
          .meta { color: #666; font-size: 12px; margin-bottom: 10px; }
          .text { line-height: 1.6; font-size: 14px; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>Major Loss & M&A Intelligence</h1>
        ${articles.map(a => `
          <div class="item">
            <div class="title">${a.headline}</div>
            <div class="meta">${a.date} | ${a.category === 'loss' ? 'Major Loss' : 'M&A'}</div>
            <div class="text">${a.summary}</div>
            <div class="meta" style="margin-top:5px;">Source: ${a.url}</div>
          </div>
        `).join('<hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">')}
        <script>
          window.onload = () => { window.print(); }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };


  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-200 font-sans flex flex-col pb-24">
      
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-800/70 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-900 rounded flex items-center justify-center text-white font-bold text-xl">
              I
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold text-slate-800 dark:text-slate-100 leading-none">
                Major Loss & M&A Intelligence
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Global Insurance & Reinsurance Monitor</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
             <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
              title="Toggle theme"
             >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Info Banner */}
        <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-500/30 rounded-lg p-3 flex items-start gap-3 text-blue-800 dark:text-blue-300 text-sm">
          <Info size={18} className="flex-shrink-0 mt-0.5" />
          <p>
            Use the dropdowns in each panel to filter intelligence by <strong>Year</strong>, <strong>Month</strong> and <strong>Location</strong> independently.
            Select items to download reports.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-12rem)] min-h-[600px]">
          
          {/* Major Losses Panel */}
          <Panel 
            title="Major Losses" 
            icon={<TrendingDown size={24} className="text-red-600 dark:text-red-500" />}
            articles={lossNews.items}
            status={lossNews.status}
            error={lossNews.error}
            bgColorClass="bg-red-50/50 dark:bg-red-900/20"
            borderColorClass="border-red-100 dark:border-red-500/20"
            selectedIds={selectedIds}
            onToggleItem={toggleSelection}
            onSelectAll={() => selectAll('loss')}
            selectedMonth={lossMonth}
            onMonthChange={handleLossMonthChange}
            months={months}
            selectedYear={lossYear}
            onYearChange={handleLossYearChange}
            years={years}
            selectedLocation={lossLocation}
            onLocationChange={handleLossLocationChange}
            locations={locations}
            onRefresh={handleLossRefresh}
            lastUpdated={lossNews.lastUpdated}
          />

          {/* M&A Panel */}
          <Panel 
            title="Mergers & Acquisitions" 
            icon={<Handshake size={24} className="text-emerald-600 dark:text-emerald-400" />}
            articles={mergerNews.items}
            status={mergerNews.status}
            error={mergerNews.error}
            bgColorClass="bg-emerald-50/50 dark:bg-emerald-900/20"
            borderColorClass="border-emerald-100 dark:border-emerald-500/20"
            selectedIds={selectedIds}
            onToggleItem={toggleSelection}
            onSelectAll={() => selectAll('merger')}
            selectedMonth={mergerMonth}
            onMonthChange={handleMergerMonthChange}
            months={months}
            selectedYear={mergerYear}
            onYearChange={handleMergerYearChange}
            years={years}
            selectedLocation={mergerLocation}
            onLocationChange={handleMergerLocationChange}
            locations={locations}
            onRefresh={handleMergerRefresh}
            lastUpdated={mergerNews.lastUpdated}
          />

        </div>
      </main>

      {/* Selection Action Bar (Floating Footer) */}
      <div 
        className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 w-[90%] max-w-2xl bg-gray-900/80 backdrop-blur-lg text-white p-4 rounded-xl shadow-2xl z-50 transition-all duration-300 border border-white/10 ${selectedIds.size > 0 ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0 pointer-events-none'}`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold">
              {selectedIds.size} Selected
            </span>
            <button onClick={clearSelection} className="text-gray-400 hover:text-white text-sm hover:underline">
              Clear
            </button>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={handleCopy}
              className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 rounded-lg transition-colors text-sm font-medium"
              title="Copy to Clipboard"
            >
              <Copy size={16} />
              <span className="hidden sm:inline">Copy</span>
            </button>
            
            <button 
              onClick={handleDownloadWord}
              className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 rounded-lg transition-colors text-sm font-medium"
              title="Download as Word Doc"
            >
              <FileText size={16} />
              <span className="hidden sm:inline">Word</span>
            </button>

            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 rounded-lg transition-colors text-sm font-medium"
              title="Print or Save as PDF"
            >
              <Printer size={16} />
              <span className="hidden sm:inline">PDF / Print</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default App;