import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[999999] bg-[#0a0a0a] flex flex-col items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="flex flex-col items-center"
      >
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full w-32 h-32 animate-pulse"></div>
          <ShieldCheck className="w-24 h-24 text-blue-500 relative z-10 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
        </div>
        
        <h1 className="text-4xl font-extrabold text-white mt-6 tracking-widest uppercase">
          Nexus
        </h1>
        <p className="text-blue-400 font-medium tracking-widest mt-2 uppercase text-xs">
          Waking up AI Engines...
        </p>

        {/* Loading Bar */}
        <div className="w-48 h-1 bg-white/10 rounded-full mt-10 overflow-hidden relative">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-600 to-purple-500"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </div>
  );
}