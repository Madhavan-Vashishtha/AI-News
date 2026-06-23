import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudSun, Droplets, Wind, MapPin, Search, AlertCircle, Loader2 } from 'lucide-react';
import { useStore } from '../store/useStore';

const RANDOM_CITIES = ["Tokyo", "Paris", "New York", "London", "Dubai", "Singapore", "Mumbai", "Sydney"];

export default function WeatherWidget() {
  const { weatherData, executeWeatherFetch, userCity, setUserCity } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [cityInput, setCityInput] = useState('');
  const [geoError, setGeoError] = useState('');
  const [placeholderCity, setPlaceholderCity] = useState("Berlin");

  const todayDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase();

  useEffect(() => { setPlaceholderCity(RANDOM_CITIES[Math.floor(Math.random() * RANDOM_CITIES.length)]); }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const lat = position.coords.latitude; const lon = position.coords.longitude;
            const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
            const geoData = await geoRes.json();
            let cityDisplay = "My Location";
            if (geoData && geoData.address) cityDisplay = geoData.address.city || geoData.address.state_district || geoData.address.state || "My Location";
            executeWeatherFetch(lat, lon, cityDisplay);
            setUserCity(cityDisplay); 
          } catch(e) { executeWeatherFetch(position.coords.latitude, position.coords.longitude, "Local Device"); }
        },
        () => setGeoError("Location access denied. Please search manually.")
      );
    } else setGeoError("Geolocation not supported.");
  }, [executeWeatherFetch, setUserCity]);

  const handleCitySearch = async (e) => {
    e.preventDefault();
    if (!cityInput.trim()) return;
    try {
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cityInput)}&limit=1`);
      const geoData = await geoRes.json();
      if (geoData && geoData.length > 0) {
        const { lat, lon, display_name } = geoData[0];
        const shortName = display_name.split(',')[0] + ", " + (display_name.split(',')[2] || "");
        executeWeatherFetch(parseFloat(lat), parseFloat(lon), shortName);
        setUserCity(shortName); 
        setSearchOpen(false); setCityInput(''); setGeoError(''); 
      } else alert("City not found. Try again!");
    } catch (err) { alert("Search server busy. Try again!"); }
  };

  const getWeatherIcon = (condition, sizeClass = "w-7 h-7") => {
    const c = condition?.toLowerCase() || '';
    if (c.includes('rain') || c.includes('drizzle')) return <CloudSun className={`${sizeClass} text-blue-400 drop-shadow-md`} />;
    if (c.includes('cloud') || c.includes('overcast')) return <CloudSun className={`${sizeClass} text-gray-400 drop-shadow-md`} />;
    return <CloudSun className={`${sizeClass} text-amber-500 drop-shadow-md`} />;
  };

  if (geoError && !weatherData) {
      return (
        <div className="p-3 max-w-[280px] w-full mx-auto text-center text-gray-800 dark:text-gray-200 text-[10px] border border-red-500/30 bg-white dark:bg-zinc-900 rounded-2xl flex flex-col items-center gap-1.5 shadow-sm nexus-surface">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <p className="font-medium">{geoError}</p>
            <button onClick={() => setSearchOpen(true)} className="mt-1 bg-black/10 dark:bg-white/10 px-2.5 py-1 rounded-lg font-semibold transition">Search City</button>
             {searchOpen && (
                <form onSubmit={handleCitySearch} className="flex gap-1.5 mt-1.5 w-full">
                  <input type="text" value={cityInput} onChange={(e) => setCityInput(e.target.value)} placeholder={placeholderCity} className="flex-1 bg-gray-50 dark:bg-zinc-950/80 text-xs px-2.5 py-1.5 rounded-xl border border-black/10 dark:border-white/10 outline-none nexus-input" autoFocus />
                  <button type="submit" className="bg-blue-600 text-white px-2.5 py-1.5 rounded-xl text-[10px] font-bold nexus-button-primary">Go</button>
                </form>
             )}
        </div>
      );
  }

  if (!weatherData) return (
    <div className="p-3.5 max-w-[320px] w-full mx-auto bg-white/5 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl flex flex-col items-center justify-center gap-2 text-gray-900 dark:text-white transition-colors">
       <Loader2 className="w-5 h-5 text-blue-500 animate-spin opacity-60" />
       <div className="text-[9px] font-bold uppercase tracking-widest opacity-50 animate-pulse">Acquiring Local Weather...</div>
    </div>
  );

  return (
    // 🔥 10% Shrink: Compressed Padding (py-3), Compact Gaps, Max-Width Maintained 🔥
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="py-3 px-4 md:py-3.5 md:px-5 w-full max-w-[420px] md:max-w-[780px] mx-auto text-gray-900 dark:text-gray-100 bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-2xl md:rounded-3xl shadow-sm relative overflow-hidden nexus-surface">
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-500/20 to-transparent blur-[50px] -z-10 rounded-full" />
      
      {searchOpen ? (
        <form onSubmit={handleCitySearch} className="flex flex-col md:flex-row gap-2 h-full justify-center items-center animate-fade-in py-1.5">
          <input type="text" value={cityInput} onChange={(e) => setCityInput(e.target.value)} placeholder={`Search e.g. ${placeholderCity}`} className="flex-1 bg-gray-50 dark:bg-zinc-950/80 text-xs px-3 py-1.5 rounded-xl border border-black/10 dark:border-white/10 outline-none nexus-input w-full" autoFocus />
          <div className="flex gap-1.5 w-full md:w-auto">
            <button type="submit" className="flex-1 md:flex-none bg-blue-600 text-white px-4 py-1.5 rounded-xl text-xs font-bold nexus-button-primary">Search</button>
            <button type="button" onClick={() => setSearchOpen(false)} className="px-3 py-1.5 bg-black/5 dark:bg-white/10 rounded-xl opacity-80 hover:opacity-100 font-bold text-xs">Cancel</button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col md:flex-row gap-2.5 md:gap-5 items-center md:items-stretch">
          
          {/* 🔥 LEFT HALF: TODAY'S WEATHER 🔥 */}
          <div className="flex-1 md:border-r border-black/10 dark:border-white/10 md:pr-4 flex flex-col justify-between w-full">
            <div className="flex justify-between items-start mb-1">
              <div>
                <div className="flex items-center gap-1.5 cursor-pointer group" onClick={() => setSearchOpen(true)}>
                  <h3 className="text-base md:text-lg font-extrabold tracking-tight group-hover:text-blue-500 transition-colors">{userCity}</h3>
                  <Search className="w-3 h-3 opacity-40 group-hover:text-blue-500" />
                </div>
                <p className="text-[8px] md:text-[9px] font-bold opacity-60 tracking-widest uppercase mt-0.5">{todayDate} • {weatherData.condition}</p>
              </div>
              <div className="flex flex-col items-center">
                {getWeatherIcon(weatherData.current?.condition || weatherData.condition, "w-6 h-6 md:w-8 md:h-8")}
                <span className="text-[8px] font-bold mt-0.5">{weatherData.current?.max_temp || weatherData.max_temp}° / {weatherData.current?.min_temp || weatherData.min_temp}°</span>
              </div>
            </div>

            <div className="flex flex-col items-start mt-0.5 mb-1.5">
              <div className="text-4xl md:text-5xl font-black tracking-tighter leading-none">
                {weatherData.current?.temp?.replace('°C', '') || weatherData.temp?.replace('°C', '')}<span className="text-xl md:text-2xl text-blue-600 dark:text-blue-400">°C</span>
              </div>
              <div className="text-[8px] md:text-[9px] font-bold opacity-50 uppercase tracking-widest mt-1">
                Feels like {weatherData.current?.feels_like || weatherData.feels_like}°
              </div>
            </div>

            <div className="flex items-center gap-3 text-[9px] md:text-[11px] font-semibold opacity-80 pt-1.5 border-t border-black/5 dark:border-white/10">
              <div className="flex items-center gap-1"><Droplets className="w-3 h-3 text-blue-500" /> Hum: {weatherData.current?.humidity || weatherData.humidity}</div>
              <div className="flex items-center gap-1"><Wind className="w-3 h-3 text-teal-500" /> Wind: {weatherData.current?.windSpeed || weatherData.windSpeed}</div>
            </div>
          </div>

          {/* 🔥 RIGHT HALF: HOURLY & EXTENDED FORECAST 🔥 */}
          <div className="flex-[1.2] flex flex-col justify-center gap-2 md:gap-2.5 pt-2.5 md:pt-0 border-t md:border-t-0 border-black/10 dark:border-white/10 w-full">
            
            {/* HOURLY ROW */}
            {weatherData.hourly && weatherData.hourly.length > 0 && (
              <div>
                 <div className="flex justify-between items-center px-1">
                    {weatherData.hourly.map((h, i) => (
                       <div key={i} className="flex flex-col items-center gap-0.5">
                          <span className="text-[7px] md:text-[8px] font-bold opacity-60 uppercase">{h.time}</span>
                          {getWeatherIcon(h.condition, 'w-3.5 h-3.5 md:w-4 md:h-4')}
                          <span className="text-[9px] md:text-[10px] font-bold">{h.temp?.replace('°C', '')}°</span>
                          <span className="text-[6px] md:text-[7px] font-bold text-blue-500 flex items-center"><Droplets className="w-2 h-2 mr-0.5"/>{h.precip}</span>
                       </div>
                    ))}
                 </div>
              </div>
            )}

            <div className="w-full h-px bg-black/5 dark:bg-white/10 rounded-full my-0.5" />

            {/* EXTENDED FORECAST ROW */}
            {weatherData.forecast && weatherData.forecast.length > 0 && (
              <div className="grid grid-cols-4 gap-1 md:gap-1.5">
                  {weatherData.forecast.slice(0, 4).map((day, idx) => (
                      <div key={idx} className="flex flex-col items-center justify-center bg-black/5 dark:bg-white/5 rounded-xl py-1 px-1.5 md:py-1.5 md:px-2 hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
                          <span className="text-[7px] md:text-[8px] uppercase font-bold opacity-70 tracking-wider mb-0.5 text-center truncate w-full">
                              {day.day}
                          </span>
                          {getWeatherIcon(day.condition, 'w-4 h-4 md:w-5 md:h-5')}
                          <div className="mt-0.5 text-[8px] md:text-[9px] font-bold flex items-center gap-1">
                            <span>{day.max_temp?.replace('°C', '') || day.max?.replace('°C', '')}°</span>
                            <span className="opacity-40">{day.min_temp?.replace('°C', '') || day.min?.replace('°C', '')}°</span>
                          </div>
                          <span className="text-[6px] md:text-[7px] font-bold text-blue-500 flex items-center mt-0.5"><Droplets className="w-2 h-2 mr-0.5"/>{day.precip}</span>
                      </div>
                  ))}
              </div>
            )}

          </div>

        </div>
      )}
    </motion.div>
  );
}