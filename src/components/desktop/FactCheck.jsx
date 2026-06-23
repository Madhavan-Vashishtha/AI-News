import React from 'react';
import { ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function FactCheck() {
  const { searchQuery, factCheckData } = useStore();

  return (
    <div className="animate-fade-in text-black dark:text-white space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-lg">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-wide">Truth Verification</h2>
            <p className="text-xs opacity-50 tracking-wider uppercase mt-1">
              Claims for: {searchQuery || "Current Topic"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar py-2 space-y-4">
        {factCheckData && factCheckData.length > 0 ? (
          factCheckData.map((item, i) => (
            <div key={i} className={`bg-black/5 dark:bg-zinc-900/40 border rounded-2xl p-5 relative overflow-hidden transition-all hover:bg-black/10 dark:hover:bg-white/5 ${item.status === 'true' ? 'border-emerald-500/20' : 'border-rose-500/20'}`}>
              <div className={`absolute top-0 right-0 w-32 h-32 blur-[50px] -z-10 ${item.status === 'true' ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}></div>
              <div className="flex items-start gap-4">
                {item.status === 'true' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0 mt-1" />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-bold tracking-widest uppercase px-2 py-0.5 rounded ${item.status === 'true' ? 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300' : 'bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300'}`}>
                      {item.verdict}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold opacity-90 mb-3">"{item.claim}"</h3>
                  <div className="bg-white/50 dark:bg-black/20 rounded-xl p-4 border border-black/5 dark:border-white/5 space-y-3">
                    {item.reality.split('\n\n').map((p, j) => (
                       <p key={j} className="text-sm opacity-80 leading-relaxed">
                         {j === 0 ? <strong className="opacity-100">Reality: </strong> : null}{p}
                       </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="opacity-40 text-sm animate-pulse">Running verification engine...</div>
        )}
      </div>
    </div>
  );
}