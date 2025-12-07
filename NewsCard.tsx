import React from 'react';
import { Article } from '../types';
import { ExternalLink, Calendar } from 'lucide-react';

interface NewsCardProps {
  article: Article;
  isSelected: boolean;
  onToggle: (id: string) => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ article, isSelected, onToggle }) => {
  return (
    <div 
      id={`article-${article.id}`} 
      className={`
        bg-white dark:bg-slate-800 border rounded-lg p-5 shadow-sm transition-all duration-200 flex flex-col group relative scroll-mt-32
        ${isSelected 
          ? 'border-blue-500 dark:border-blue-500 ring-1 ring-blue-500 bg-blue-50/10 dark:bg-blue-900/10' 
          : 'border-gray-200 dark:border-slate-700 hover:shadow-md'
        }
      `}
    >
      <div className="flex gap-4 mb-2">
        {/* Checkbox Area */}
        <div className="pt-1 flex-shrink-0">
          <input 
            type="checkbox" 
            checked={isSelected}
            onChange={() => onToggle(article.id)}
            className="w-5 h-5 text-blue-600 bg-gray-100 dark:bg-slate-600 border-gray-300 dark:border-slate-500 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 cursor-pointer"
          />
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-4">
            <h3 className="text-gray-900 dark:text-slate-100 font-bold text-lg leading-tight group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
              <a href={article.url} target="_blank" rel="noopener noreferrer">
                {article.headline}
              </a>
            </h3>
            <a 
              href={article.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex-shrink-0 text-gray-400 dark:text-gray-500 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors"
            >
                <ExternalLink size={18} />
            </a>
          </div>
          
          <div className="flex items-center text-gray-500 dark:text-slate-400 text-xs font-medium mt-2 mb-3">
            <Calendar size={14} className="mr-1.5" />
            <span>{article.date}</span>
          </div>
          
          <p className="text-gray-600 dark:text-slate-300 text-sm leading-relaxed mb-4">
            {article.summary}
          </p>
          
          <div className="pt-3 border-t border-gray-100 dark:border-slate-700">
            <a 
              href={article.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
            >
              Read full story &rarr;
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};