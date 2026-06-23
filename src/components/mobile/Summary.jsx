import React, { useState } from 'react';
import { Play, Pause, Volume2, Sparkles, Zap, BrainCircuit, CheckCircle2, Clock } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function Summary() {
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Matrix State: Depth x Time
  const [activeDepth, setActiveDepth] = useState('quick');
  const [activeTime, setActiveTime] = useState('this_week');
  
  const { summaryData } = useStore();

  const getDisplayText = () => {
    if (!summaryData) return null;
    if (typeof summaryData === 'string') return summaryData;
    if (summaryData[activeTime] && typeof summaryData[activeTime] === 'object') {
        return summaryData[activeTime][activeDepth];
    }
    return summaryData.this_week?.quick || "Processing deeper analysis...";
  };

  const displayText = getDisplayText();

  const handleTTS = () => {
    if (!displayText) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(displayText);
      utterance.onend = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };

  const paragraphs = displayText ? displayText.split(/\n+/).filter(p => p.trim() !== '') : [];

  return (
    <div className="text-black dark:text-white animate-fade-in pb-12 nexus-workspace-content">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <h2 className="text-lg font-bold">Executive Brief</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={handleTTS} className={`p-2 rounded-full ${isPlaying ? 'bg-purple-600 text-white' : 'bg-black/5 dark:bg-white/10 nexus-icon-button'}`}>
            {isPlaying ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 mb-4">
        {/* Depth Matrix */}
        <div className="flex gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-xl w-full nexus-surface-subtle">
          {[
            { id: 'quick', label: 'Quick', icon: Zap },
            { id: 'deep', label: 'Deep', icon: BrainCircuit },
            { id: 'pro', label: 'Pro', icon: CheckCircle2 }
          ].map((mode) => {
            const Icon = mode.icon;
            return (
              <button key={mode.id} onClick={() => setActiveDepth(mode.id)} className={`flex-1 flex justify-center items-center gap-1.5 px-2 py-2 rounded-lg text-[11px] font-semibold transition-all ${activeDepth === mode.id ? 'bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300' : 'opacity-50 nexus-faint'}`}>
                <Icon className="w-3.5 h-3.5" />
                {mode.label}
              </button>
            )
          })}
        </div>
        
        {/* Time Matrix */}
        <div className="flex gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-xl w-full nexus-surface-subtle">
          {[
            { id: 'this_week', label: 'This Week' },
            { id: 'last_month', label: 'Last Month' },
            { id: 'older', label: 'Older' }
          ].map((time) => (
            <button key={time.id} onClick={() => setActiveTime(time.id)} className={`flex-1 flex justify-center items-center gap-1.5 px-2 py-2 rounded-lg text-[11px] font-semibold transition-all ${activeTime === time.id ? 'bg-black/10 dark:bg-white/10 opacity-100 nexus-chip' : 'opacity-50 nexus-faint'}`}>
              <Clock className="w-3.5 h-3.5" /> {time.label}
            </button>
          ))}
        </div>
      </div>

      <div className="text-sm leading-relaxed opacity-90 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-2xl p-5 font-medium nexus-card nexus-text-primary">
        {paragraphs.length > 0 ? (
          <div className="animate-fade-in space-y-4">
             {paragraphs.map((para, idx) => (
               <p key={idx}>{para}</p>
             ))}
          </div>
        ) : (
          <p className="animate-pulse opacity-50">Analyzing matrix context...</p>
        )}
      </div>
    </div>
  );
}