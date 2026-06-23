import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, ExternalLink, X, Bookmark, BookmarkCheck } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function Articles() {
  const { articlesData, expandedArticle, setExpandedArticle, logSearchActivity, savedArticles, toggleSaveArticle } = useStore();
  const [visibleCount, setVisibleCount] = useState(5);

  const visibleArticles = articlesData ? articlesData.slice(0, visibleCount) : [];
  const isSaved = expandedArticle ? savedArticles.some(a => a.url === expandedArticle.url) : false;

  return (
    <div className="text-black dark:text-white animate-fade-in pb-12">
      <div className="flex items-center gap-2 mb-6">
        <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <h2 className="text-lg font-bold">Live Coverage</h2>
      </div>
      <div className="space-y-4">
        {visibleArticles.length > 0 ? (
          <>
            {visibleArticles.map((article, i) => (
              <div 
                key={i} 
                onClick={() => setExpandedArticle(article)}
                className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl p-4 cursor-pointer hover:bg-black/10 dark:hover:bg-white/10 transition-colors nexus-card"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">{article.source}</span>
                  <span className="text-[10px] text-black/40 dark:text-white/40">{article.time}</span>
                </div>
                <h3 className="text-sm font-semibold text-black/90 dark:text-white/90 mb-3">{article.title}</h3>
                <p className="text-xs text-black/60 dark:text-white/60 mb-3 line-clamp-2">{article.content || article.summary}</p>
                
                <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5" /> Tap to read full analysis
                </div>
              </div>
            ))}
            
            {visibleCount < articlesData.length && (
              <button 
                onClick={() => setVisibleCount(prev => prev + 5)}
                className="w-full py-3 border border-black/10 dark:border-white/10 rounded-xl text-xs font-semibold text-black/70 dark:text-white/70 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                Load More Articles ({articlesData.length - visibleCount} left)
              </button>
            )}
          </>
        ) : (
          <div className="text-black/40 dark:text-white/40 text-sm animate-pulse text-center">Scanning sources...</div>
        )}
      </div>

      <AnimatePresence>
        {expandedArticle && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/90 dark:bg-black/95 backdrop-blur-md p-4 nexus-overlay"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-3xl p-6 w-full max-h-[85vh] shadow-2xl flex flex-col text-black dark:text-white nexus-surface-strong"
            >
              <div className="flex justify-between items-start mb-6 shrink-0">
                <div>
                  <span className="text-[10px] font-bold bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded uppercase mr-2">
                    {expandedArticle.source}
                  </span>
                  <span className="text-[10px] text-black/40 dark:text-white/40">{expandedArticle.time}</span>
                </div>
                <button onClick={() => setExpandedArticle(null)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 bg-black/5 dark:bg-black/20 rounded-full text-black/80 dark:text-white/80 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <h3 className="text-xl font-bold mb-4 shrink-0 leading-tight">
                {expandedArticle.title}
              </h3>
              
              <div className="space-y-4 opacity-80 leading-relaxed text-sm overflow-y-auto no-scrollbar pb-4 flex-1">
                {(expandedArticle.content || expandedArticle.summary).split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {/* 🔥 UPDATED MOBILE FOOTER WITH SAVE BUTTON 🔥 */}
              <div className="flex items-center gap-2 pt-4 border-t border-black/10 dark:border-white/10 shrink-0">
                <a href={expandedArticle.url} target="_blank" rel="noopener noreferrer" onClick={() => logSearchActivity('link', { title: expandedArticle.title, url: expandedArticle.url })} className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 px-4 py-3 rounded-xl transition-all nexus-button-primary">
                  <ExternalLink className="w-4 h-4" /> Open
                </a>
                <button 
                  onClick={() => toggleSaveArticle(expandedArticle)} 
                  className={`flex items-center justify-center p-3 border rounded-xl transition-all active:scale-95 ${isSaved ? 'bg-purple-500/10 border-purple-500/50 text-purple-600 dark:text-purple-400' : 'bg-transparent border-black/20 dark:border-white/20 text-black dark:text-white'}`}
                >
                  {isSaved ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
