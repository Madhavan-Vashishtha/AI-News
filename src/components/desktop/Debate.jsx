import React from 'react';
import { MessageSquare, ThumbsUp, ThumbsDown, Minus } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function Debate() {
  const { searchQuery, debateData } = useStore();

  return (
    <div className="animate-fade-in text-black dark:text-white space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-pink-500/10 dark:bg-pink-500/20 rounded-lg">
            <MessageSquare className="w-5 h-5 text-pink-600 dark:text-pink-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-wide">AI Multi-Perspective</h2>
            <p className="text-xs opacity-50 tracking-wider uppercase mt-1">
              Debate on: {searchQuery || "Current Topic"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar py-2">
        {debateData ? (
          <div className="grid grid-cols-3 gap-6 h-full">
            {/* FOR */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20 w-fit">
                <ThumbsUp className="w-4 h-4" /> <span className="font-bold text-sm tracking-wider uppercase">Proponents</span>
              </div>
              <div className="space-y-3">
                {debateData.for.map((point, i) => (
                  <div key={i} className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl p-4 text-sm opacity-80 hover:bg-black/10 dark:hover:bg-white/10 transition-colors space-y-2">
                    {point.split('\n\n').map((p, j) => <p key={j}>{p}</p>)}
                  </div>
                ))}
              </div>
            </div>
            
            {/* NEUTRAL */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 bg-blue-500/10 px-4 py-2 rounded-xl border border-blue-500/20 w-fit">
                <Minus className="w-4 h-4" /> <span className="font-bold text-sm tracking-wider uppercase">Objective</span>
              </div>
              <div className="space-y-3">
                {debateData.neutral.map((point, i) => (
                  <div key={i} className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl p-4 text-sm opacity-80 hover:bg-black/10 dark:hover:bg-white/10 transition-colors space-y-2">
                    {point.split('\n\n').map((p, j) => <p key={j}>{p}</p>)}
                  </div>
                ))}
              </div>
            </div>
            
            {/* AGAINST */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 bg-rose-500/10 px-4 py-2 rounded-xl border border-rose-500/20 w-fit">
                <ThumbsDown className="w-4 h-4" /> <span className="font-bold text-sm tracking-wider uppercase">Critics</span>
              </div>
              <div className="space-y-3">
                {debateData.against.map((point, i) => (
                  <div key={i} className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl p-4 text-sm opacity-80 hover:bg-black/10 dark:hover:bg-white/10 transition-colors space-y-2">
                    {point.split('\n\n').map((p, j) => <p key={j}>{p}</p>)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="opacity-40 text-sm animate-pulse">Analyzing perspectives...</div>
        )}
      </div>
    </div>
  );
}