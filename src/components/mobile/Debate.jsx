import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function Debate() {
  const { debateData } = useStore();
  const [activeTab, setActiveTab] = useState('for');

  if (!debateData) return <div className="text-black/40 dark:text-white/40 text-sm animate-pulse text-center">Analyzing perspectives...</div>;

  return (
    <div className="text-black dark:text-white animate-fade-in pb-12">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="w-5 h-5 text-pink-500 dark:text-pink-400" />
        <h2 className="text-lg font-bold">Perspectives</h2>
      </div>
      
      <div className="flex bg-black/5 dark:bg-white/5 rounded-xl p-1 mb-4">
        <button onClick={() => setActiveTab('for')} className={`flex-1 py-1.5 text-xs font-bold rounded-lg ${activeTab === 'for' ? 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'opacity-40'}`}>Proponents</button>
        <button onClick={() => setActiveTab('neutral')} className={`flex-1 py-1.5 text-xs font-bold rounded-lg ${activeTab === 'neutral' ? 'bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'opacity-40'}`}>Objective</button>
        <button onClick={() => setActiveTab('against')} className={`flex-1 py-1.5 text-xs font-bold rounded-lg ${activeTab === 'against' ? 'bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400' : 'opacity-40'}`}>Critics</button>
      </div>

      <div className="space-y-3">
        {debateData[activeTab].map((point, i) => (
          <div key={i} className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl p-4 text-sm opacity-80 space-y-2">
            {point.split('\n\n').map((p, j) => <p key={j}>{p}</p>)}
          </div>
        ))}
      </div>
    </div>
  );
}