import React, { useState } from 'react';
import { Clock, ChevronRight, X, ArrowUpDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store/useStore';

export default function Timeline() {
  const { searchQuery, timelineData } = useStore();
  const [selectedItem, setSelectedItem] = useState(null);
  const [sortDesc, setSortDesc] = useState(true); // true = Newest first, false = Oldest first

  const displayData = timelineData ? (sortDesc ? timelineData : [...timelineData].reverse()) : [];

  return (
    <div className="animate-fade-in text-black dark:text-white space-y-6 h-full flex flex-col relative">
      <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 dark:bg-amber-500/20 rounded-lg">
            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-wide">Chronological Timeline</h2>
            <p className="text-xs opacity-50 tracking-wider uppercase mt-1">
              Events for: {searchQuery || "Current Topic"}
            </p>
          </div>
        </div>
        
        {/* 🔥 SORTING TOGGLE BUTTON 🔥 */}
        {timelineData && timelineData.length > 0 && (
          <button 
            onClick={() => setSortDesc(!sortDesc)}
            className="flex items-center gap-2 px-3 py-1.5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg text-sm font-semibold transition-colors"
          >
            <ArrowUpDown className="w-4 h-4" />
            {sortDesc ? "Latest First" : "Oldest First"}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar py-4 relative">
        <div className="absolute left-8 top-4 bottom-4 w-px bg-gradient-to-b from-amber-500/50 via-black/10 dark:via-white/10 to-transparent"></div>
        
        <div className="space-y-8 relative">
          {displayData.length > 0 ? (
            displayData.map((item, index) => (
              <div key={index} className="flex gap-6 relative group cursor-pointer" onClick={() => setSelectedItem(item)}>
                <div className="w-16 flex flex-col items-center shrink-0 pt-1">
                  <div className="w-4 h-4 rounded-full bg-white dark:bg-zinc-900 border-2 border-amber-500 z-10 group-hover:scale-125 group-hover:bg-amber-500 transition-all shadow-[0_0_10px_rgba(245,158,11,0)] group-hover:shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
                </div>
                
                <div className="flex-1 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-2xl p-5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors group-hover:border-black/10 dark:group-hover:border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 px-2.5 py-1 rounded-md tracking-widest uppercase">
                      {item.date || item.year}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold opacity-90 mb-2 flex items-center gap-2">
                    {item.title}
                    <ChevronRight className="w-4 h-4 opacity-30 group-hover:text-amber-500 dark:group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
                  </h3>
                  <p className="text-sm opacity-60 leading-relaxed line-clamp-2">
                    {item.brief || item.desc}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="opacity-40 text-sm ml-16 animate-pulse">Generating chronological data...</div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedItem && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 dark:bg-black/70 backdrop-blur-md p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-2xl p-8 max-w-2xl w-full shadow-2xl max-h-[85vh] overflow-y-auto no-scrollbar">
              <div className="flex justify-between items-start mb-6">
                <span className="text-xs font-bold bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 px-3 py-1.5 rounded-lg tracking-widest uppercase">
                  {selectedItem.date || selectedItem.year}
                </span>
                <button onClick={() => setSelectedItem(null)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl opacity-50 hover:opacity-100 transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <h3 className="text-3xl font-bold mb-6">{selectedItem.title}</h3>
              <div className="space-y-5 opacity-80 leading-relaxed text-base">
                {(selectedItem.detailed_desc || selectedItem.desc).split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}