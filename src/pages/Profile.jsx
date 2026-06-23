import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Phone, MapPin, Search, Bookmark, Calendar, ArrowLeft, Save, User as UserIcon, X, Trash2, CheckSquare, Square } from 'lucide-react';
import { useStore } from '../store/useStore';
import { db, doc, deleteDoc, updateDoc } from '../lib/firebase';

const formatTimestamp = (ts) => {
  if (!ts) return 'Recent';
  try {
    if (ts.seconds) return new Date(ts.seconds * 1000).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    if (typeof ts === 'number') return new Date(ts).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    if (ts instanceof Date) return ts.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    return new Date(ts).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  } catch (e) {
    return 'Recent';
  }
};

export default function Profile() {
  const { userProfile, setUserProfile, setCurrentView, user, searchHistory, setSearchHistory, savedArticles, setSavedArticles, toggleSaveArticle } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(userProfile);
  const fileInputRef = useRef(null);
  
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);

  // Bulk Selection States
  const [isSearchSelectionMode, setIsSearchSelectionMode] = useState(false);
  const [selectedSearches, setSelectedSearches] = useState([]);
  const [isSavedSelectionMode, setIsSavedSelectionMode] = useState(false);
  const [selectedSaved, setSelectedSaved] = useState([]);

  const groupedSearches = useMemo(() => {
    if (!searchHistory) return [];
    const groups = {};
    searchHistory.forEach(log => {
      const key = log.query.toLowerCase().trim();
      if (!groups[key]) groups[key] = { query: log.query, count: 0, latest: log.timestamp };
      groups[key].count += 1;
      if (log.timestamp > groups[key].latest) groups[key].latest = log.timestamp;
    });
    return Object.values(groups).sort((a, b) => b.latest - a.latest);
  }, [searchHistory]);

  const handleDeleteSelectedSearches = async () => {
    if (selectedSearches.length === 0 || !user) return;
    try {
      const logsToDelete = searchHistory.filter(log => selectedSearches.includes(log.query.toLowerCase().trim()));
      for (const log of logsToDelete) {
        await deleteDoc(doc(db, "users", user.uid, "searches", log.id));
      }
      const newHistory = searchHistory.filter(log => !selectedSearches.includes(log.query.toLowerCase().trim()));
      setSearchHistory(newHistory);
      const newCount = Math.max(0, userProfile.searches - logsToDelete.length);
      await updateDoc(doc(db, "users", user.uid), { searches: newCount });
      setUserProfile({ ...userProfile, searches: newCount });
      setSelectedSearches([]);
      setIsSearchSelectionMode(false);
    } catch(e) { console.error("Error deleting searches", e); }
  };

  const handleDeleteSelectedSaved = async () => {
    if (selectedSaved.length === 0 || !user) return;
    try {
      for (const id of selectedSaved) {
        await deleteDoc(doc(db, "users", user.uid, "savedArticles", id));
      }
      const newSaved = savedArticles.filter(a => !selectedSaved.includes(a.id));
      setSavedArticles(newSaved);
      const newCount = Math.max(0, userProfile.saved - selectedSaved.length);
      await updateDoc(doc(db, "users", user.uid), { saved: newCount });
      setUserProfile({ ...userProfile, saved: newCount });
      setSelectedSaved([]);
      setIsSavedSelectionMode(false);
    } catch(e) { console.error("Error deleting saved articles", e); }
  };

  const handleSave = () => { setUserProfile(formData); setIsEditing(false); };
  const handleImageUpload = (e) => { const file = e.target.files[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => setFormData({ ...formData, photoUrl: reader.result }); reader.readAsDataURL(file); } };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen w-full pt-6 sm:pt-8 px-4 sm:px-8 pb-20 max-w-4xl mx-auto z-10 relative text-gray-900 dark:text-gray-100">
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        <div className="flex items-center gap-3">
          <button onClick={() => setCurrentView('home')} className="p-2.5 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 shadow-sm rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors nexus-icon-button"><ArrowLeft className="w-5 h-5 text-gray-800 dark:text-gray-200" /></button>
          <h1 className="text-2xl sm:text-3xl font-extrabold hidden sm:block text-gray-900 dark:text-white">Profile</h1>
        </div>
        {!isEditing ? (
          <button onClick={() => setIsEditing(true)} className="px-4 py-2 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 text-blue-700 dark:text-blue-400 font-bold rounded-xl text-sm transition-all shadow-sm">Edit Profile</button>
        ) : (
          <button onClick={handleSave} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-sm shadow-md active:scale-95 nexus-button-primary"><Save className="w-4 h-4" /> Save</button>
        )}
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 rounded-2xl p-5 sm:p-8 shadow-sm nexus-surface">
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-center sm:items-start">
          
          <div className="flex flex-col items-center shrink-0">
            <div className="relative group w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-2 border-blue-500/20 bg-gray-50 dark:bg-zinc-950 shadow-sm">
              {formData.photoUrl ? <img src={formData.photoUrl} alt="Profile" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-300 dark:text-zinc-800 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-zinc-900 dark:to-zinc-950">{formData.name.charAt(0) || 'U'}</div>}
              {isEditing && <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer" onClick={() => fileInputRef.current?.click()}><Camera className="w-6 h-6 text-white" /><input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" /></div>}
            </div>
            <h2 className="text-xl font-bold mt-4 mb-0.5 text-center text-gray-900 dark:text-white">{formData.name || 'User'}</h2>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium text-center">{user?.email || formData.email || 'user@nexus.ai'}</p>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Full Name</label>
              {isEditing ? <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-blue-500 nexus-input" /> : <div className="text-sm font-semibold text-gray-900 dark:text-white bg-gray-50 dark:bg-zinc-950 px-3 py-2 rounded-xl border border-transparent nexus-surface-subtle">{formData.name || 'Not provided'}</div>}
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Gender</label>
              {isEditing ? (
                <select value={formData.gender || ''} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white outline-none nexus-input">
                  <option value="" disabled>Select</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                </select>
              ) : <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white bg-gray-50 dark:bg-zinc-950 px-3 py-2 rounded-xl nexus-surface-subtle"><UserIcon className="w-3.5 h-3.5 text-gray-400" /> {formData.gender || 'Not provided'}</div>}
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Phone</label>
              {isEditing ? <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-blue-500 nexus-input" /> : <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white bg-gray-50 dark:bg-zinc-950 px-3 py-2 rounded-xl nexus-surface-subtle"><Phone className="w-3.5 h-3.5 text-gray-400" /> {formData.phone || 'Not provided'}</div>}
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">DOB</label>
              {isEditing ? <input type="date" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white outline-none dark:[color-scheme:dark] nexus-input" /> : <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white bg-gray-50 dark:bg-zinc-950 px-3 py-2 rounded-xl nexus-surface-subtle"><Calendar className="w-3.5 h-3.5 text-gray-400" /> {formData.dob ? new Date(formData.dob).toLocaleDateString() : 'Not provided'}</div>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Location</label>
              {isEditing ? <input type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-blue-500 nexus-input" /> : <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white bg-gray-50 dark:bg-zinc-950 px-3 py-2 rounded-xl nexus-surface-subtle"><MapPin className="w-3.5 h-3.5 text-gray-400" /> {formData.address || 'Not provided'}</div>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-white/10">
          <button onClick={() => setShowSearchModal(true)} className="flex flex-col items-center justify-center p-3 bg-blue-50 dark:bg-blue-500/5 hover:bg-blue-100 dark:hover:bg-blue-500/10 border border-blue-100 dark:border-blue-500/10 rounded-2xl transition-colors">
            <Search className="w-5 h-5 text-blue-500 mb-1 opacity-80" />
            <div className="text-xl font-extrabold text-blue-700 dark:text-blue-400">{formData.searches}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">Searches</div>
          </button>
          <button onClick={() => setShowSavedModal(true)} className="flex flex-col items-center justify-center p-3 bg-purple-50 dark:bg-purple-500/5 hover:bg-purple-100 dark:hover:bg-purple-500/10 border border-purple-100 dark:border-purple-500/10 rounded-2xl transition-colors">
            <Bookmark className="w-5 h-5 text-purple-500 mb-1 opacity-80" />
            <div className="text-xl font-extrabold text-purple-700 dark:text-purple-400">{formData.saved}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">Saved</div>
          </button>
        </div>
      </div>

      {/* 🔥 WIDER (+20%) & HEIGHT +40% MODALS 🔥 */}
      <AnimatePresence>
        {showSearchModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4 nexus-overlay">
             <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 rounded-2xl p-6 w-full max-w-6xl shadow-2xl flex flex-col h-[70vh] nexus-surface-strong">
               <div className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-white/10 pb-3 shrink-0">
                 <div className="flex items-center gap-3">
                   <h3 className="font-bold text-lg text-gray-900 dark:text-white">Top Searches</h3>
                   {groupedSearches.length > 0 && (
                     isSearchSelectionMode ? (
                       <div className="flex items-center gap-2">
                         <button onClick={() => selectedSearches.length === groupedSearches.length ? setSelectedSearches([]) : setSelectedSearches(groupedSearches.map(g => g.query))} className="text-xs font-bold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1">{selectedSearches.length === groupedSearches.length ? <CheckSquare className="w-4 h-4"/> : <Square className="w-4 h-4"/>}</button>
                         <button onClick={() => { setIsSearchSelectionMode(false); setSelectedSearches([]); }} className="text-xs font-bold px-2.5 py-1 bg-gray-200 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 rounded-lg">Cancel</button>
                         <button onClick={handleDeleteSelectedSearches} disabled={selectedSearches.length === 0} className="text-xs font-bold px-2.5 py-1 bg-rose-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /></button>
                       </div>
                     ) : <button onClick={() => setIsSearchSelectionMode(true)} className="text-xs font-bold px-2.5 py-1 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 rounded-lg">Manage</button>
                   )}
                 </div>
                 <button onClick={() => { setShowSearchModal(false); setIsSearchSelectionMode(false); }} className="p-1.5 bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"><X className="w-4 h-4"/></button>
               </div>
               <div className="flex-1 overflow-y-auto space-y-3 no-scrollbar pr-1 w-full">
                  {groupedSearches.length > 0 ? groupedSearches.map((g, i) => {
                    const isSelected = selectedSearches.includes(g.query);
                    return (
                    <div key={i} onClick={() => isSearchSelectionMode && setSelectedSearches(prev => prev.includes(g.query) ? prev.filter(q=>q!==g.query) : [...prev, g.query])} className={`flex justify-between items-center px-4 py-3 rounded-xl border transition-all cursor-pointer w-full nexus-card ${isSelected ? 'bg-blue-50 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/50' : 'bg-gray-50 dark:bg-zinc-950 border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/20'}`}>
                      <div className="flex items-center gap-3 w-full overflow-hidden">
                        {isSearchSelectionMode && (
                          <div className="p-1 shrink-0">
                            {isSelected ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4 text-gray-400" />}
                          </div>
                        )}
                        <div className="flex-1 flex justify-between items-center gap-4">
                          <div className="flex flex-col truncate pr-2">
                            <span className="font-bold text-sm text-blue-700 dark:text-blue-400 capitalize truncate">"{g.query}"</span>
                            <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase mt-0.5">Searched {g.count} time{g.count > 1 ? 's' : ''}</span>
                          </div>
                          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium shrink-0">{formatTimestamp(g.latest)}</span>
                        </div>
                      </div>
                    </div>
                  )}) : <div className="text-xs text-gray-500 dark:text-gray-400 text-center py-4">No search data.</div>}
               </div>
             </motion.div>
          </motion.div>
        )}

        {showSavedModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4 nexus-overlay">
             <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 rounded-2xl p-6 w-full max-w-6xl shadow-2xl flex flex-col h-[70vh] nexus-surface-strong">
               <div className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-white/10 pb-3 shrink-0">
                 <div className="flex items-center gap-3">
                   <h3 className="font-bold text-lg text-gray-900 dark:text-white">Saved Articles</h3>
                   {savedArticles.length > 0 && (
                     isSavedSelectionMode ? (
                       <div className="flex items-center gap-2">
                         <button onClick={() => selectedSaved.length === savedArticles.length ? setSelectedSaved([]) : setSelectedSaved(savedArticles.map(a => a.id))} className="text-xs font-bold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1">{selectedSaved.length === savedArticles.length ? <CheckSquare className="w-4 h-4"/> : <Square className="w-4 h-4"/>}</button>
                         <button onClick={() => { setIsSavedSelectionMode(false); setSelectedSaved([]); }} className="text-xs font-bold px-2.5 py-1 bg-gray-200 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 rounded-lg">Cancel</button>
                         <button onClick={handleDeleteSelectedSaved} disabled={selectedSaved.length === 0} className="text-xs font-bold px-2.5 py-1 bg-rose-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /></button>
                       </div>
                     ) : <button onClick={() => setIsSavedSelectionMode(true)} className="text-xs font-bold px-2.5 py-1 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 rounded-lg">Manage</button>
                   )}
                 </div>
                 <button onClick={() => { setShowSavedModal(false); setIsSavedSelectionMode(false); }} className="p-1.5 bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"><X className="w-4 h-4"/></button>
               </div>
               <div className="flex-1 overflow-y-auto space-y-3 no-scrollbar pr-1 w-full">
                  {savedArticles.length > 0 ? savedArticles.map(a => {
                    const isSelected = selectedSaved.includes(a.id);
                    return (
                    <div key={a.id} className={`p-4 bg-gray-50 dark:bg-zinc-950 rounded-xl border transition-all relative group w-full nexus-card ${isSelected ? 'bg-blue-50 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/50' : 'border-gray-200 dark:border-white/5'}`}>
                      <div className="flex items-start gap-3 w-full">
                        {isSavedSelectionMode && (
                          <div className="pt-1 cursor-pointer shrink-0" onClick={() => setSelectedSaved(prev => prev.includes(a.id) ? prev.filter(id=>id!==a.id) : [...prev, a.id])}>
                            {isSelected ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4 text-gray-400" />}
                          </div>
                        )}
                        <div className="flex-1 w-full">
                          {!isSavedSelectionMode && <button onClick={() => toggleSaveArticle(a)} className="absolute top-3 right-3 p-1.5 bg-rose-100 dark:bg-rose-500/10 text-rose-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3 h-3"/></button>}
                          <div className="flex justify-between items-start mb-2 w-full">
                            <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-md uppercase tracking-wider">{a.source}</span>
                            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium shrink-0">{formatTimestamp(a.savedAt)}</span>
                          </div>
                          <h4 className="font-semibold text-sm leading-snug pr-6 text-gray-900 dark:text-white truncate">{a.title}</h4>
                        </div>
                      </div>
                    </div>
                  )}) : <div className="text-xs text-gray-500 dark:text-gray-400 text-center py-4">No saved articles.</div>}
               </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}