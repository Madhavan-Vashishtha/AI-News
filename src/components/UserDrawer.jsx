import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, History, LogOut, Settings, Bookmark } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function UserDrawer() {
  const { isDrawerOpen, setIsDrawerOpen, executeSearch } = useStore();

  // Temporary mock history data
  const mockHistory = [
    "Ukraine War timeline",
    "NEET Exam updates",
    "AI Regulation 2026",
    "Global Tech Stocks"
  ];

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Background Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsDrawerOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />

          {/* Sliding Drawer */}
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 w-full max-w-sm h-full bg-zinc-900/90 border-l border-white/10 z-[101] p-6 flex flex-col shadow-2xl backdrop-blur-md"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <User className="w-5 h-5 text-blue-500" /> Account
              </h2>
              <button 
                onClick={() => setIsDrawerOpen(false)} 
                className="p-2 bg-white/5 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Card */}
            <div className="glass-panel p-4 mb-8 flex items-center gap-4 bg-white/5 border-white/10">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-lg font-bold text-white shadow-lg">
                U
              </div>
              <div>
                <h3 className="text-white font-semibold">Pro User</h3>
                <p className="text-xs text-white/50">Student Tier (Active)</p>
              </div>
            </div>

            {/* History Section */}
            <div className="flex-1 overflow-y-auto no-scrollbar">
              <div className="flex items-center gap-2 text-white/50 text-xs font-semibold uppercase tracking-wider mb-4">
                <History className="w-4 h-4" /> Previous Sessions
              </div>
              <div className="space-y-2">
                {mockHistory.map((query, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setIsDrawerOpen(false);
                      executeSearch(query); // Clicking history restarts that search!
                    }}
                    className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 border border-transparent hover:border-white/10 rounded-xl transition-all text-left group"
                  >
                    <Bookmark className="w-4 h-4 text-white/30 group-hover:text-blue-400 transition-colors" />
                    <span className="text-sm text-white/80 group-hover:text-white truncate">{query}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-6 pt-6 border-t border-white/10 space-y-2 shrink-0">
              <button className="w-full flex items-center gap-3 p-3 text-white/60 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                <Settings className="w-4 h-4" /> <span className="text-sm">Settings & Themes</span>
              </button>
              <button className="w-full flex items-center gap-3 p-3 text-rose-400/80 hover:text-rose-400 hover:bg-rose-400/10 rounded-xl transition-all">
                <LogOut className="w-4 h-4" /> <span className="text-sm">Log Out</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}