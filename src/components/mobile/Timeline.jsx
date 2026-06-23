import React, { useState } from 'react';
import { Clock, X, ArrowUpDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store/useStore';

export default function Timeline() {
  const { timelineData } = useStore();
  const [selectedItem, setSelectedItem] = useState(null);
  const [sortDesc, setSortDesc] = useState(true);

  const displayData = timelineData ? (sortDesc ? timelineData : [...timelineData].reverse()) : [];

  return (
    <div className="text-black dark:text-white animate-fade-in pb-12 relative">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-500 dark:text-amber-400" />
          <h2 className="text-lg font-bold">Chronology</h2>
        </div>
        {timelineData && timelineData.length > 0 && (
          <button 
            onClick={() => setSortDesc(!sortDesc)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-black/5 dark:bg-white/5 rounded-lg text-xs font-bold"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            {sortDesc ? "Latest First" : "Oldest First"}
          </button>
        )}
      </div>

      <div className="relative border-l border-black/10 dark:border-white/10 ml-3 space-y-6">
        {displayData.length > 0 ? (
          displayData.map((item, i) => (
            <div key={i} className="relative pl-6 cursor-pointer" onClick={() => setSelectedItem(item)}>
              <div className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white dark:border-zinc-900 shadow-md"></div>
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-300 bg-amber-500/10 dark:bg-amber-500/20 px-2 py-0.5 rounded uppercase">{item.date || item.year}</span>
              <h3 className="text-base font-bold opacity-90 mt-1">{item.title}</h3>
              <p className="text-xs opacity-60 mt-1 line-clamp-2">{item.brief || item.desc}</p>
            </div>
          ))
        ) : (
          <p className="pl-6 text-sm opacity-40 animate-pulse">Generating timeline...</p>
        )}
      </div>

      <AnimatePresence>
        {selectedItem && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-white/90 dark:bg-black/90 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-3xl p-6 w-full max-h-[85vh] shadow-2xl flex flex-col"
            >
              <div className="flex justify-between items-start mb-6 shrink-0">
                <span className="text-xs font-bold bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 px-3 py-1.5 rounded-lg uppercase tracking-wider">
                  {selectedItem.date || selectedItem.year}
                </span>
                <button onClick={() => setSelectedItem(null)} className="p-2 bg-black/5 dark:bg-white/10 rounded-full opacity-60 hover:opacity-100 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h3 className="text-2xl font-bold mb-4 shrink-0">{selectedItem.title}</h3>
              <div className="space-y-4 opacity-80 leading-relaxed text-sm overflow-y-auto no-scrollbar pb-4 flex-1">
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