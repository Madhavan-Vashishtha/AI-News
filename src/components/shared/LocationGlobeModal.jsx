import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Search } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const COUNTRY_LANGUAGES = {
  'India': ['English', 'Hindi', 'Tamil', 'Telugu'],
  'USA': ['English', 'Spanish'],
  'Sweden': ['English', 'Swedish'],
  'France': ['English', 'French'],
  'Japan': ['English', 'Japanese'],
  'Germany': ['English', 'German'],
  'Brazil': ['English', 'Portuguese'],
  'Global': ['English']
};

// Canvas Particle Globe Component
const ParticleGlobe = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = canvas.width = 300;
    let height = canvas.height = 300;
    
    let particles = [];
    const radius = 120;
    const fov = 250;
    let angleX = 0;
    let angleY = 0;

    // Generate dots forming a sphere
    for (let i = 0; i < 400; i++) {
      const phi = Math.acos(-1 + (2 * i) / 400);
      const theta = Math.sqrt(400 * Math.PI) * phi;
      particles.push({
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi)
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      angleX += 0.002;
      angleY += 0.005;

      particles.forEach(p => {
        // Rotate
        let x1 = p.x * Math.cos(angleY) - p.z * Math.sin(angleY);
        let z1 = p.z * Math.cos(angleY) + p.x * Math.sin(angleY);
        let y1 = p.y * Math.cos(angleX) - z1 * Math.sin(angleX);
        let z2 = z1 * Math.cos(angleX) + p.y * Math.sin(angleX);

        // Project
        const scale = fov / (fov + z2);
        const x2 = x1 * scale + width / 2;
        const y2 = y1 * scale + height / 2;

        // Draw
        ctx.beginPath();
        ctx.arc(x2, y2, Math.max(0.5, 2 * scale), 0, 2 * Math.PI);
        // Fade out dots in the back
        ctx.fillStyle = `rgba(59, 130, 246, ${Math.max(0.1, scale - 0.5)})`;
        ctx.fill();
      });

      requestAnimationFrame(render);
    };
    render();
  }, []);

  return <canvas ref={canvasRef} className="w-48 h-48 sm:w-56 sm:h-56 mix-blend-screen" />;
};

export default function LocationGlobeModal() {
  const { isLocationModalOpen, setIsLocationModalOpen, selectedLocation, setSelectedLocation, setSelectedLanguage } = useStore();
  const [searchInput, setSearchInput] = useState('');

  const countries = Object.keys(COUNTRY_LANGUAGES);
  const filteredCountries = countries.filter(c => c.toLowerCase().includes(searchInput.toLowerCase()));

  const handleSelect = (country) => {
    setSelectedLocation(country);
    setSelectedLanguage('English');
    setIsLocationModalOpen(false);
  };

  return (
    <AnimatePresence>
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            className="w-full max-w-xl bg-zinc-950 border border-white/10 rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
          >
            {/* Real Rotating Interactive Sphere Header */}
            <div className="relative h-64 bg-gradient-to-b from-blue-900/20 to-black flex flex-col items-center justify-center border-b border-white/5 overflow-hidden">
              <button onClick={() => setIsLocationModalOpen(false)} className="absolute top-4 right-4 p-2 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors z-10">
                <X className="w-5 h-5" />
              </button>
              
              <ParticleGlobe />
              
              {/* Drop Pin Animation */}
              <motion.div 
                initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5, type: 'spring' }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-[-30px] flex flex-col items-center drop-shadow-[0_0_15px_rgba(59,130,246,0.8)]"
              >
                <MapPin className="w-8 h-8 text-blue-400 fill-blue-500/20" />
                <div className="w-3 h-1 bg-black/50 rounded-full blur-[2px] mt-1" />
              </motion.div>
              
              <h2 className="absolute bottom-4 text-white font-bold tracking-widest uppercase text-sm drop-shadow-md">Global Radar</h2>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3 mb-4 focus-within:border-blue-500/50 transition-colors">
                <Search className="w-5 h-5 text-white/40" />
                <input 
                  type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Drop pin on country..." 
                  className="flex-1 bg-transparent text-white placeholder-white/30 outline-none text-base"
                />
              </div>

              <div className="space-y-2 max-h-[40vh] overflow-y-auto no-scrollbar pr-2">
                {filteredCountries.map(country => (
                  <button
                    key={country} onClick={() => handleSelect(country)}
                    className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all ${
                      selectedLocation === country 
                      ? 'bg-blue-600/20 border border-blue-500/50 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                      : 'bg-white/5 border border-transparent text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <MapPin className="w-5 h-5" />
                      <span className="font-semibold text-base">{country}</span>
                    </div>
                    {selectedLocation === country && <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,1)]" />}
                  </button>
                ))}
                {filteredCountries.length === 0 && <p className="text-center text-white/40 py-6">Coordinates not found.</p>}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}