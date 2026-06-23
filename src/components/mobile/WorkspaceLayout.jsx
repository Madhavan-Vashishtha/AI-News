import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, AlignLeft, Clock, MessageSquare, ShieldCheck, ArrowLeft, ChevronDown, Globe, Languages, X, Compass } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { COUNTRY_LANGUAGES } from '../shared/LocationGlobeModal';
import Articles from './Articles';
import Summary from './Summary';
import Timeline from './Timeline';
import Debate from './Debate';
import FactCheck from './FactCheck';

const TABS = [
  { id: 'articles', label: 'Articles', icon: FileText, color: 'rgba(59, 130, 246, 0.35)' },
  { id: 'summary', label: 'Summary', icon: AlignLeft, color: 'rgba(139, 92, 246, 0.35)' },
  { id: 'timeline', label: 'Timeline', icon: Clock, color: 'rgba(245, 158, 11, 0.35)' },
  { id: 'debate', label: 'Debate', icon: MessageSquare, color: 'rgba(236, 72, 153, 0.35)' },
  { id: 'factcheck', label: 'Fact Check', icon: ShieldCheck, color: 'rgba(16, 185, 129, 0.35)' }
];

export default function MobileWorkspace() {
  const { 
    searchQuery, setSearchQuery, setActiveTabGlow, executeSearch, setIsChatOpen, setCurrentView,
    selectedLocation, setIsLocationModalOpen, selectedLanguage, setSelectedLanguage
  } = useStore();
  
  const [activeTab, setActiveTab] = useState('articles');
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  useEffect(() => {
    const selectedTab = TABS.find(t => t.id === activeTab);
    if (selectedTab) setActiveTabGlow(selectedTab.color);
  }, [activeTab, setActiveTabGlow]);

  const handleNewSearch = (e) => {
    e.preventDefault();
    if (localSearch.trim() && localSearch !== searchQuery) {
      executeSearch(localSearch);
    }
  };

  const activeTabData = TABS.find(t => t.id === activeTab);
  const ActiveIcon = activeTabData?.icon || FileText;
  const availableLanguages = COUNTRY_LANGUAGES[selectedLocation] || ['English'];

  return (
    <div className="relative w-full h-screen flex flex-col bg-black/5 dark:bg-black/40 z-10 overflow-hidden text-black dark:text-white">
      
      <header className="relative w-full pt-4 px-4 pb-4 bg-white/80 dark:bg-zinc-900/50 backdrop-blur-md border-b border-black/10 dark:border-white/10 shrink-0 z-[99999] nexus-surface">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => { setSearchQuery(''); setCurrentView('home'); }} className="p-2 bg-black/5 dark:bg-white/5 rounded-full text-black/80 dark:text-white/80 hover:text-black dark:hover:text-white transition-colors nexus-icon-button">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <form onSubmit={handleNewSearch} className="flex-1 flex items-center bg-black/5 dark:bg-white/5 rounded-full px-4 py-2 border border-black/5 dark:border-white/5 focus-within:border-blue-500/50 transition-colors nexus-input">
            <Search className="w-4 h-4 text-black/40 dark:text-white/40 mr-2" />
            <input 
              type="text" value={localSearch} onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-transparent text-black dark:text-white text-sm outline-none"
            />
            <button type="submit" className="hidden">Search</button>
          </form>
        </div>

        <div className="flex gap-2 mb-4">
           <button 
             onClick={() => setIsLocationModalOpen(true)}
             className="flex-1 flex items-center justify-center gap-2 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-2 text-xs font-semibold text-black/80 dark:text-white/80 active:bg-black/10 dark:active:bg-white/10 nexus-chip"
           >
             <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> {selectedLocation}
           </button>
           <button 
             onClick={() => setIsLangMenuOpen(true)}
             className="flex-1 flex items-center justify-center gap-2 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-2 text-xs font-semibold text-black/80 dark:text-white/80 active:bg-black/10 dark:active:bg-white/10 nexus-chip"
           >
             <Languages className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> {selectedLanguage}
           </button>
        </div>

        <div className="relative z-[99999]">
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)} 
            className="w-full flex items-center justify-between bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3 text-blue-600 dark:text-blue-400 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ActiveIcon className="w-5 h-5" />
              <span className="font-semibold">{activeTabData?.label}</span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-xl overflow-hidden shadow-2xl nexus-surface-strong"
              >
                {TABS.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => { setActiveTab(tab.id); setIsDropdownOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 border-b border-black/5 dark:border-white/5 last:border-0 transition-colors ${activeTab === tab.id ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'text-black/70 dark:text-white/70 hover:bg-black/5 dark:hover:bg-white/5'}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-24 no-scrollbar">
        {activeTab === 'articles' && <Articles />}
        {activeTab === 'summary' && <Summary />}
        {activeTab === 'timeline' && <Timeline />}
        {activeTab === 'debate' && <Debate />}
        {activeTab === 'factcheck' && <FactCheck />}
      </main>

      <button 
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-6 right-6 p-3.5 bg-white dark:bg-zinc-900 text-black dark:text-white border border-black/10 dark:border-white/10 rounded-full shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-110 active:scale-95 transition-all z-[90] flex items-center justify-center group nexus-surface-strong"
      >
        <Compass className="w-6 h-6 text-blue-600 dark:text-blue-400 group-hover:animate-spin-slow" />
      </button>

      <AnimatePresence>
        {isLangMenuOpen && (
          <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm sm:items-center nexus-overlay">
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full sm:max-w-md bg-white dark:bg-zinc-900 border-t sm:border border-black/10 dark:border-white/10 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl nexus-surface-strong"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-black dark:text-white flex items-center gap-2"><Languages className="w-5 h-5 text-purple-600 dark:text-purple-400"/> Select Language</h3>
                <button onClick={() => setIsLangMenuOpen(false)} className="p-2 bg-black/5 dark:bg-white/5 rounded-full text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white"><X className="w-5 h-5"/></button>
              </div>
              <div className="space-y-3 max-h-[50vh] overflow-y-auto no-scrollbar">
                {availableLanguages.map(lang => (
                  <button
                    key={lang}
                    onClick={() => { setSelectedLanguage(lang); setIsLangMenuOpen(false); }}
                    className={`w-full text-left px-5 py-4 rounded-2xl font-medium transition-all ${
                      selectedLanguage === lang ? 'bg-purple-500/10 border border-purple-500/50 text-purple-600 dark:text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]' : 'bg-black/5 dark:bg-white/5 text-black/80 dark:text-white/80 hover:bg-black/10 dark:hover:bg-white/10'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
