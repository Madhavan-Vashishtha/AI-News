import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Globe, Newspaper, CheckCircle2, X, Bookmark, BookmarkCheck } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function Articles() {
  const { searchQuery, articlesData, logSearchActivity, savedArticles, toggleSaveArticle } = useStore();
  const [selectedSource, setSelectedSource] = useState(null);
  const [visibleCount, setVisibleCount] = useState(5);
  const [expandedArticle, setExpandedArticle] = useState(null);

  const sources = useMemo(() => {
    if (!articlesData) return [];
    const sourceMap = {};
    articlesData.forEach(a => { sourceMap[a.source] = (sourceMap[a.source] || 0) + 1; });
    return Object.entries(sourceMap).map(([name, count]) => ({ id: name, name, count }));
  }, [articlesData]);

  const filteredArticles = selectedSource ? articlesData?.filter(a => a.source === selectedSource) || [] : articlesData || [];
  const visibleArticles = filteredArticles.slice(0, visibleCount);

  const isSaved = expandedArticle ? savedArticles.some(a => a.url === expandedArticle.url) : false;

  return (
    <div className="animate-fade-in text-black dark:text-white h-full flex flex-col relative">
      <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4 mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 dark:bg-blue-500/20 rounded-lg">
            <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-wide">Live Coverage</h2>
            <p className="text-xs opacity-50 tracking-wider uppercase mt-1">Top Sources for: {searchQuery || "Current Topic"}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 gap-6 overflow-hidden h-full pb-4">
        <div className="w-64 border-r border-black/10 dark:border-white/10 pr-4 flex flex-col shrink-0 h-full overflow-y-auto no-scrollbar">
          <h3 className="text-sm font-semibold opacity-90 mb-4 flex items-center gap-2 sticky top-0 bg-white/80 dark:bg-zinc-900/50 backdrop-blur-md py-2 z-10">
            <Newspaper className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Sources
          </h3>
          <div className="space-y-2">
            <button onClick={() => { setSelectedSource(null); setVisibleCount(5); }} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedSource === null ? 'bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-bold' : 'opacity-60 hover:bg-black/5 dark:hover:bg-white/5 hover:opacity-100'}`}>All Sources</button>
            {sources.map((source) => (
              <button key={source.id} onClick={() => { setSelectedSource(source.id); setVisibleCount(5); }} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center justify-between ${selectedSource === source.id ? 'bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-bold' : 'opacity-60 hover:bg-black/5 dark:hover:bg-white/5 hover:opacity-100'}`}>
                <span className="flex items-center gap-2 truncate"><CheckCircle2 className="w-3 h-3 text-emerald-500 dark:text-emerald-400 shrink-0" /><span className="truncate">{source.name}</span></span><span className="text-xs opacity-50">{source.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar pr-2 space-y-4 h-full pb-10">
          {visibleArticles.length > 0 ? (
            <>
              {visibleArticles.map((article, i) => (
                <div key={i} onClick={() => setExpandedArticle(article)} className="group bg-black/5 dark:bg-zinc-900/40 border border-black/5 dark:border-white/5 rounded-2xl p-5 hover:bg-black/10 dark:hover:bg-white/5 transition-all cursor-pointer nexus-card">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold tracking-wider text-blue-600 dark:text-blue-400 uppercase bg-blue-500/10 px-2.5 py-1 rounded-md">{article.source}</span>
                    <span className="text-xs opacity-40">{article.time}</span>
                  </div>
                  <h3 className="text-lg font-semibold opacity-90 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-2">{article.title}</h3>
                  <p className="text-sm opacity-60 mb-4 leading-relaxed line-clamp-2">{article.content || article.summary}</p>
                  <div className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Click to read full analysis <ExternalLink className="w-3 h-3" />
                  </div>
                </div>
              ))}
              {visibleCount < filteredArticles.length && <button onClick={() => setVisibleCount(prev => prev + 5)} className="w-full py-3 mt-4 border border-black/10 dark:border-white/10 rounded-xl text-sm font-semibold opacity-70 hover:bg-black/5 dark:hover:bg-white/5 hover:opacity-100 transition-colors">Load More Articles</button>}
            </>
          ) : <div className="opacity-40 text-sm animate-pulse">Scanning news networks...</div>}
        </div>
      </div>

      <AnimatePresence>
        {expandedArticle && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-md p-4 nexus-overlay">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-3xl p-8 max-w-3xl w-full shadow-2xl max-h-[85vh] flex flex-col text-black dark:text-white nexus-surface-strong">
              <div className="flex justify-between items-start mb-6 shrink-0">
                <div>
                  <span className="text-xs font-bold bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg tracking-widest uppercase mr-3">{expandedArticle.source}</span>
                  <span className="text-sm opacity-40">{expandedArticle.time}</span>
                </div>
                <button onClick={() => setExpandedArticle(null)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl opacity-50 hover:opacity-100 transition-colors"><X className="w-6 h-6" /></button>
              </div>
              <h3 className="text-3xl font-bold mb-6 shrink-0 leading-tight">{expandedArticle.title}</h3>
              <div className="space-y-5 opacity-80 leading-relaxed text-base overflow-y-auto pr-4 pb-6 no-scrollbar flex-1">
                {(expandedArticle.content || expandedArticle.summary).split('\n\n').map((para, idx) => <p key={idx}>{para}</p>)}
              </div>
              
              {/* 🔥 UPDATED FOOTER WITH SAVE BUTTON 🔥 */}
              <div className="flex items-center gap-3 pt-4 border-t border-black/10 dark:border-white/10 shrink-0">
                <a href={expandedArticle.url} target="_blank" rel="noopener noreferrer" onClick={() => logSearchActivity('link', { title: expandedArticle.title, url: expandedArticle.url })} className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 px-4 py-3 rounded-xl transition-all shadow-md active:scale-95 nexus-button-primary">
                  <ExternalLink className="w-4 h-4" /> Open Original Source
                </a>
                <button 
                  onClick={() => toggleSaveArticle(expandedArticle)} 
                  className={`flex items-center justify-center gap-2 px-4 py-3 border rounded-xl text-sm font-bold transition-all active:scale-95 ${isSaved ? 'bg-purple-500/10 border-purple-500/50 text-purple-600 dark:text-purple-400' : 'bg-transparent border-black/20 dark:border-white/20 text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5'}`}
                >
                  {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  {isSaved ? 'Saved' : 'Save Article'}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
