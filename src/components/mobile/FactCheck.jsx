import React from 'react';
import { ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function FactCheck() {
  const { factCheckData } = useStore();

  return (
    <div className="text-black dark:text-white animate-fade-in pb-12">
      <div className="flex items-center gap-2 mb-6">
        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        <h2 className="text-lg font-bold">Truth Verification</h2>
      </div>
      <div className="space-y-4">
        {factCheckData && factCheckData.length > 0 ? (
          factCheckData.map((item, i) => (
            <div key={i} className={`border rounded-xl p-4 ${item.status === 'true' ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-rose-500/20 bg-rose-500/5'}`}>
              <div className="flex items-start gap-3 mb-2">
                {item.status === 'true' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" /> : <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />}
                <div className="flex-1">
                  <span className={`text-[10px] font-bold uppercase ${item.status === 'true' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{item.verdict}</span>
                  <h3 className="text-sm font-semibold opacity-90 mt-0.5">"{item.claim}"</h3>
                </div>
              </div>
              <div className="bg-white/50 dark:bg-black/20 p-3 rounded-lg mt-3 space-y-2">
                {item.reality.split('\n\n').map((p, j) => (
                   <p key={j} className="text-xs opacity-80 leading-relaxed">
                     {j === 0 ? <strong className="opacity-100">Reality: </strong> : null}{p}
                   </p>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="opacity-40 text-sm animate-pulse text-center">Verifying facts...</div>
        )}
      </div>
    </div>
  );
}