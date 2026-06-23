import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, FileText, AlignLeft, Clock, MessageSquare, ShieldCheck, Home, Globe, Languages, Compass } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { COUNTRY_LANGUAGES } from '../shared/LocationGlobeModal';
import Articles from './Articles';
import Summary from './Summary';
import Timeline from './Timeline';
import Debate from './Debate';
import FactCheck from './FactCheck';

const TABS = [
  { id: 'articles', label: 'Articles', icon: FileText, color: 'rgba(59, 130, 246, 0.18)' },
  { id: 'summary', label: 'Summary', icon: AlignLeft, color: 'rgba(139, 92, 246, 0.18)' },
  { id: 'timeline', label: 'Timeline', icon: Clock, color: 'rgba(245, 158, 11, 0.18)' },
  { id: 'debate', label: 'AI Debate', icon: MessageSquare, color: 'rgba(236, 72, 153, 0.18)' },
  { id: 'factcheck', label: 'Fact Check', icon: ShieldCheck, color: 'rgba(16, 185, 129, 0.18)' }
];

export default function WorkspaceLayout() {
  const { 
    searchQuery, setSearchQuery, setActiveTabGlow, executeSearch, 
    selectedLocation, setIsLocationModalOpen,
    selectedLanguage, setSelectedLanguage, setIsChatOpen, setCurrentView
  } = useStore();
  
  const [activeTab, setActiveTab] = useState('articles');
  const [localSearch, setLocalSearch] = useState(searchQuery);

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

  const availableLanguages = COUNTRY_LANGUAGES[selectedLocation] || ['English'];

  return (
    <div className="relative w-full h-screen flex flex-col pt-4 px-8 max-w-7xl mx-auto z-10">
      <header className="w-full glass-panel flex items-center justify-between px-6 py-3 mb-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 nexus-surface">
        <div className="flex items-center gap-4 w-full max-w-xl">
          {/* 🔥 Fix: Added setCurrentView('home') for routing */}
          <button onClick={() => { setSearchQuery(''); setCurrentView('home'); }} className="p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white nexus-icon-button">
            <Home className="w-5 h-5" />
          </button>
          
          <form onSubmit={handleNewSearch} className="relative flex-1 flex items-center bg-black/5 dark:bg-zinc-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2 focus-within:border-blue-500 transition-colors nexus-input">
            <Search className="w-4 h-4 text-black/40 dark:text-white/40 mr-2" />
            <input 
              type="text" 
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-transparent text-black dark:text-white placeholder-black/40 dark:placeholder-white/40 text-sm outline-none"
            />
            <button type="submit" className="hidden">Search</button>
          </form>

          <button 
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center gap-2 bg-black/5 dark:bg-zinc-900/50 border border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 rounded-xl px-3 py-2 text-black/80 dark:text-white/80 text-sm transition-colors nexus-chip"
          >
            <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>{selectedLocation}</span>
          </button>

          <div className="relative flex items-center bg-black/5 dark:bg-zinc-900/50 border border-black/10 dark:border-white/10 rounded-xl px-3 py-2 nexus-input">
            <Languages className="w-4 h-4 text-purple-600 dark:text-purple-400 mr-2" />
            <select 
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-transparent text-black/80 dark:text-white/80 text-sm outline-none appearance-none cursor-pointer pr-4 animate-fade-in"
            >
              {availableLanguages.map(lang => <option key={lang} value={lang} className="bg-white dark:bg-zinc-900">{lang}</option>)}
            </select>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'text-black dark:text-white' : 'text-black/50 dark:text-white/50 hover:text-black/80 dark:hover:text-white/80 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {isActive && (
                  <motion.div
                    layoutId="desktopTabIndicator"
                    className="absolute inset-0 border border-blue-500/20 dark:border-white/20 bg-blue-500/10 dark:bg-white/10 rounded-xl -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 overflow-y-auto pb-6 no-scrollbar relative">
        <div className="w-full h-full border border-black/10 dark:border-white/10 rounded-2xl bg-white/50 dark:bg-white/5 backdrop-blur-sm p-8 nexus-surface">
          {activeTab === 'articles' && <Articles />}
          {activeTab === 'summary' && <Summary />}
          {activeTab === 'timeline' && <Timeline />}
          {activeTab === 'debate' && <Debate />}
          {activeTab === 'factcheck' && <FactCheck />}
        </div>
      </main>

      <button 
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-8 right-8 p-4 bg-white dark:bg-zinc-900 text-black dark:text-white rounded-full shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.2)] border border-black/10 dark:border-white/10 hover:scale-110 active:scale-95 transition-all z-50 flex items-center justify-center group nexus-surface-strong"
      >
        <Compass className="w-7 h-7 text-blue-600 dark:text-blue-400 group-hover:animate-spin-slow" />
      </button>
    </div>
  );
}
