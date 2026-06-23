import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, Sparkles, Clock, Zap, BrainCircuit, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function Summary() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechSynthesisReady, setSpeechSynthesisReady] = useState(false);
  
  // Matrix State: Depth x Time
  const [activeDepth, setActiveDepth] = useState('quick');
  const [activeTime, setActiveTime] = useState('this_week');
  
  const { searchQuery, summaryData } = useStore();

  useEffect(() => {
    if ('speechSynthesis' in window) setSpeechSynthesisReady(true);
  }, []);

  const getDisplayText = () => {
    if (!summaryData) return null;
    if (typeof summaryData === 'string') return summaryData; // Error fallback
    // Matrix fetch: Check if new nested format exists, else fallback to old format gracefully
    if (summaryData[activeTime] && typeof summaryData[activeTime] === 'object') {
        return summaryData[activeTime][activeDepth];
    }
    return summaryData.this_week?.quick || "Processing deeper analysis...";
  };

  const displayText = getDisplayText();

  const handleTTS = () => {
    if (!speechSynthesisReady || !displayText) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(displayText);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.lang.includes('en-US') && v.name.includes('Google')) || voices[0];
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.onend = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };

  const paragraphs = displayText ? displayText.split(/\n+/).filter(p => p.trim() !== '') : [];

  return (
    <div className="animate-fade-in text-black dark:text-white space-y-6 h-full flex flex-col relative nexus-workspace-content">
      <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4 shrink-0 nexus-border">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/10 dark:bg-purple-500/20 rounded-lg">
            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-wide">AI Executive Summary</h2>
            <p className="text-xs opacity-50 tracking-wider uppercase mt-1 nexus-muted">
              Analysis for: {searchQuery || "Current Topic"}
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button onClick={handleTTS} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${isPlaying ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(147,51,234,0.3)]' : 'bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 opacity-80 hover:opacity-100 nexus-chip'}`}>
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? 'Pause Audio' : 'Listen'}
            <Volume2 className={`w-4 h-4 ml-1 ${isPlaying ? 'animate-pulse' : 'opacity-50'}`} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between bg-black/5 dark:bg-zinc-900/50 p-2 rounded-xl border border-black/5 dark:border-white/5 shrink-0 nexus-surface-subtle">
          {/* Depth Toggles */}
          <div className="flex gap-1">
            {[
              { id: 'quick', label: 'Quick', icon: Zap },
              { id: 'deep', label: 'Deep', icon: BrainCircuit },
              { id: 'pro', label: 'Pro', icon: CheckCircle2 }
            ].map((mode) => {
              const Icon = mode.icon;
              return (
                <button 
                  key={mode.id} onClick={() => setActiveDepth(mode.id)} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeDepth === mode.id ? 'bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300' : 'opacity-50 hover:bg-black/5 dark:hover:bg-white/5 hover:opacity-100 nexus-faint'}`}
                >
                  <Icon className="w-3.5 h-3.5" /> {mode.label}
                </button>
              );
            })}
          </div>
          
          {/* Timeframe Toggles */}
          <div className="flex gap-1 border-l border-black/10 dark:border-white/10 pl-2">
            {[
              { id: 'this_week', label: 'This Week' },
              { id: 'last_month', label: 'Last Month' },
              { id: 'older', label: 'Older' }
            ].map((time) => (
              <button 
                key={time.id} onClick={() => setActiveTime(time.id)} 
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTime === time.id ? 'bg-black/10 dark:bg-white/10 opacity-100 nexus-chip' : 'opacity-50 hover:opacity-100 nexus-faint'}`}
              >
                <Clock className="w-3.5 h-3.5" /> {time.label}
              </button>
            ))}
          </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar relative">
        <div className="prose prose-invert max-w-none text-base leading-relaxed opacity-90 font-medium nexus-text-primary">
           {paragraphs.length > 0 ? (
             <div className="animate-fade-in space-y-5">
               {paragraphs.map((para, idx) => (
                 <p key={idx}>{para}</p>
               ))}
             </div>
           ) : (
             <div className="animate-pulse flex flex-col gap-3 mt-4">
               <div className="h-4 bg-black/10 dark:bg-white/10 rounded w-3/4"></div>
               <div className="h-4 bg-black/10 dark:bg-white/10 rounded w-full"></div>
               <div className="h-4 bg-black/10 dark:bg-white/10 rounded w-5/6"></div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}