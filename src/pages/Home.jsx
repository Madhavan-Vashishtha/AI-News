import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Settings, User, Compass, TrendingUp, Globe, LogIn } from 'lucide-react';
import { useStore } from '../store/useStore';
import WeatherWidget from '../components/WeatherWidget';

const FALLBACK_TRENDING = ["NEET Exam updates", "Ukraine War timeline", "AI Regulation 2026", "Global Tech Stocks", "SpaceX Mars Mission"];
const FALLBACK_PLACEHOLDERS = ["Search for 'NEET Exam reforms'...", "Search for 'Quantum Computing'...", "Search for 'India Independence'..."];

export default function Home() {
  const { 
    executeSearch, searchQuery, setSearchQuery,
    trendingTopics, searchPlaceholders, executeTrendingFetch,
    selectedLocation, setIsLocationModalOpen,
    setCurrentView, user, setIsAuthModalOpen
  } = useStore();
  
  const [placeholderText, setPlaceholderText] = useState(FALLBACK_PLACEHOLDERS[0]);
  const [inputVal, setInputVal] = useState('');

  // 🔥 FIX: Empty dependency array [] so it NEVER loops backend requests. 🔥
  useEffect(() => { 
    executeTrendingFetch(); 
  }, []); // <-- CHANGED THIS

  useEffect(() => {
    const arr = searchPlaceholders && searchPlaceholders.length > 0 ? searchPlaceholders : FALLBACK_PLACEHOLDERS;
    let index = 0; setPlaceholderText(arr[0]);
    const interval = setInterval(() => { index = (index + 1) % arr.length; setPlaceholderText(arr[index]); }, 4000);
    return () => clearInterval(interval);
  }, [searchPlaceholders]);

  const handleSearchSubmit = (e) => { e.preventDefault(); if (inputVal.trim()) executeSearch(inputVal); };
  const handleChipClick = (topic) => { setInputVal(topic); executeSearch(topic); };

  const topicsToRender = trendingTopics && trendingTopics.length > 0 ? trendingTopics : FALLBACK_TRENDING;

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-6 z-10 overflow-x-hidden text-gray-900 dark:text-gray-100">
      
      <header className="absolute top-0 left-0 w-full flex justify-between items-center max-w-7xl mx-auto px-4 py-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 font-bold text-xl tracking-wider">
          <Compass className="w-6 h-6 text-blue-600 dark:text-blue-500 animate-spin-slow" />
          <span>NEXUS<span className="text-blue-600 dark:text-blue-500">NEWS</span></span>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4">
          <button onClick={() => setCurrentView('settings')} className="p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors">
            <Settings className="w-5 h-5" />
          </button>
          
          {user ? (
            <button onClick={() => setCurrentView('profile')} className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-full transition-all shadow-lg shadow-blue-600/30">
              <User className="w-5 h-5" />
            </button>
          ) : (
            <button onClick={() => setIsAuthModalOpen(true)} className="flex items-center gap-2 px-4 py-1.5 bg-white text-black font-bold rounded-full transition-all hover:bg-gray-200 active:scale-95 shadow-lg">
              <LogIn className="w-4 h-4" /> Sign In
            </button>
          )}
        </motion.div>
      </header>

      <main className="flex flex-col items-center justify-center max-w-4xl w-full mx-auto mt-16 sm:mt-12">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-b from-blue-600 to-purple-700 dark:from-blue-400 dark:to-purple-500">
            Understand the Noise.
          </h1>
          <p className="text-sm sm:text-base opacity-70 max-w-xl mx-auto mb-6 font-medium">
            Get instant contextual multi-dimensional summaries, analytical real-time data, and fact-checking metrics.
          </p>
          
          <button onClick={() => setIsLocationModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-1.5 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-full text-xs sm:text-sm transition-all hover:border-blue-500 active:scale-95 font-semibold">
            <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" /> 
            Focus Region: <span className="font-bold">{selectedLocation || 'Auto'}</span>
          </button>
        </motion.div>

        <motion.form onSubmit={handleSearchSubmit} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full relative max-w-2xl mb-6 shadow-xl rounded-2xl group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl opacity-20 dark:opacity-40 blur group-focus-within:opacity-50 transition duration-300"></div>
          <div className="relative flex items-center bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-2xl overflow-hidden px-4 py-1.5 sm:py-2">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 opacity-40 mr-3 shrink-0" />
            <input 
              type="text" value={inputVal} onChange={(e) => setInputVal(e.target.value)} placeholder={placeholderText}
              className="w-full bg-transparent outline-none focus:ring-0 py-2 text-sm sm:text-base font-medium"
            />
            <button type="submit" className="ml-2 bg-blue-600 text-white px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold hover:bg-blue-500 active:scale-95 shadow-md">Analyze</button>
          </div>
        </motion.form>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="w-full max-w-2xl flex flex-wrap items-center justify-center gap-2 mb-10">
          <div className="flex items-center gap-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-60 mr-1"><TrendingUp className="w-3.5 h-3.5" /><span>Live Trends:</span></div>
          {topicsToRender.map((topic, index) => <button key={index} onClick={() => handleChipClick(topic)} className="text-[10px] sm:text-xs font-semibold bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 px-2.5 py-1.5 rounded-xl transition-all hover:border-blue-500 active:scale-95">{topic}</button>)}
        </motion.div>

        <div className="w-full flex justify-center"><WeatherWidget /></div>
      </main>
    </div>
  );
}