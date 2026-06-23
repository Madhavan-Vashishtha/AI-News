import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Moon, Sun, Image as ImageIcon, MessageSquare, Search as SearchIcon, Plus, LogOut, Trash2, CheckSquare, Square, Edit2, Check, ExternalLink, Bookmark, Share2, X } from 'lucide-react';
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

export default function Settings() {
  const { setCurrentView, chatSessions, searchHistory, setSearchHistory, setChatHistory, setCurrentChatId, setIsChatOpen, user, userProfile, setUserProfile, isDarkMode, setIsDarkMode, wallpaper, setWallpaper, wallpaperTint, setWallpaperTint, logoutUser, setIsAuthModalOpen, deleteChats, renameChat, savedArticles, setSavedArticles, toggleSaveArticle } = useStore();
  const [activeTab, setActiveTab] = useState('appearance');
  
  // Chat Selection
  const [selectedChats, setSelectedChats] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [editingChatId, setEditingChatId] = useState(null);
  const [newChatTitle, setNewChatTitle] = useState('');
  
  // Search Selection
  const [isSearchSelectionMode, setIsSearchSelectionMode] = useState(false);
  const [selectedSearches, setSelectedSearches] = useState([]);
  const [activeSearchGroup, setActiveSearchGroup] = useState(null);

  // Saved Selection
  const [isSavedSelectionMode, setIsSavedSelectionMode] = useState(false);
  const [selectedSaved, setSelectedSaved] = useState([]);

  const TABS = [
    { id: 'appearance', label: 'Appearance', icon: isDarkMode ? Moon : Sun },
    { id: 'chats', label: 'Chat History', icon: MessageSquare },
    { id: 'searches', label: 'Searches', icon: SearchIcon },
    { id: 'saved', label: 'Saved', icon: Bookmark }
  ];

  const groupedSearches = useMemo(() => {
    if (!searchHistory) return [];
    const groups = {};
    searchHistory.forEach(log => {
      const key = log.query.toLowerCase().trim();
      if (!groups[key]) groups[key] = { query: log.query, count: 0, logs: [], latest: log.timestamp };
      groups[key].count += 1;
      groups[key].logs.push(log);
      if (log.timestamp > groups[key].latest) groups[key].latest = log.timestamp;
    });
    return Object.values(groups).sort((a, b) => b.latest - a.latest);
  }, [searchHistory]);

  const analyzeImageBrightness = (dataUrl) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width; canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let r=0, g=0, b=0;
        for(let i=0; i<data.length; i+=4) { r += data[i]; g += data[i+1]; b += data[i+2]; }
        const pixels = data.length / 4;
        const avgB = (0.299 * (r/pixels)) + (0.587 * (g/pixels)) + (0.114 * (b/pixels));
        resolve(avgB > 127); 
      };
      img.src = dataUrl;
    });
  };

  const handleWallpaperChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = reader.result;
        const isLight = await analyzeImageBrightness(result);
        setWallpaper(result, isLight);
      };
      reader.readAsDataURL(file);
    }
  };

  const startNewChat = () => {
    if(!user) { setIsAuthModalOpen(true); return; }
    setChatHistory([]); setCurrentChatId(null); setCurrentView('home'); setTimeout(() => setIsChatOpen(true), 300);
  };

  const openOldChat = (chat) => {
    setChatHistory(chat.messages || []); setCurrentChatId(chat.id); setCurrentView('home'); setTimeout(() => setIsChatOpen(true), 300);
  };

  const toggleSelectAllChats = () => selectedChats.length === chatSessions.length ? setSelectedChats([]) : setSelectedChats(chatSessions.map(c => c.id));
  const handleDeleteSelected = async () => { if (selectedChats.length === 0) return; await deleteChats(selectedChats); setSelectedChats([]); setIsSelectionMode(false); };
  const handleDeleteSingle = async (id, e) => { e.stopPropagation(); await deleteChats([id]); };
  const handleRenameSubmit = (chatId, e) => { e.stopPropagation(); if(newChatTitle.trim()) renameChat(chatId, newChatTitle); setEditingChatId(null); };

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

  const handleShare = async (article) => {
    if (navigator.share) { try { await navigator.share({ title: article.title, url: article.url }); } catch(e){} } 
    else { navigator.clipboard.writeText(article.url); alert("Link copied!"); }
  };

  const TINTS = [
    { label: 'None', value: 'bg-transparent' },
    { label: 'Dark Filter', value: 'bg-black/60' },
    { label: 'Light Filter', value: 'bg-white/60' },
    { label: 'Blue Tint', value: 'bg-blue-900/50' },
    { label: 'Red Tint', value: 'bg-rose-900/50' }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen w-full pt-4 sm:pt-8 px-4 sm:px-8 pb-20 max-w-5xl mx-auto z-10 relative text-gray-900 dark:text-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setCurrentView('home')} className="p-2.5 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 shadow-sm rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"><ArrowLeft className="w-5 h-5 text-gray-800 dark:text-gray-200" /></button>
          <h1 className="text-2xl sm:text-3xl font-extrabold hidden sm:block text-gray-900 dark:text-white">Settings</h1>
        </div>
        {user ? (
          <button onClick={logoutUser} className="flex items-center gap-2 px-4 py-2 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 font-bold rounded-xl transition-colors text-sm"><LogOut className="w-4 h-4" /> Logout</button>
        ) : (
          <button onClick={() => setIsAuthModalOpen(true)} className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors shadow-sm text-sm">Sign In</button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4 sm:gap-6 h-[75vh]">
        <div className="flex flex-row md:flex-col w-full md:w-56 gap-2 shrink-0 bg-white dark:bg-zinc-900 p-2 sm:p-4 rounded-2xl border border-gray-200 dark:border-white/10 shadow-sm overflow-x-auto no-scrollbar items-center md:items-stretch">
          <button onClick={startNewChat} className="hidden md:flex items-center justify-center gap-2 w-full py-2.5 mb-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-sm transition-all text-sm shrink-0">
            <Plus className="w-4 h-4" /> New Chat
          </button>
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => { setActiveTab(tab.id); setIsSelectionMode(false); setIsSearchSelectionMode(false); setIsSavedSelectionMode(false); setSelectedChats([]); setSelectedSearches([]); setSelectedSaved([]); }} className={`flex items-center justify-center md:justify-start gap-2 px-4 md:px-3 py-2.5 md:py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${isActive ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 border border-transparent'}`}>
                <Icon className="w-4 h-4" /> <span className="hidden md:block">{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 shadow-sm rounded-2xl p-4 sm:p-6">
          
          {activeTab === 'appearance' && (
            <div className="space-y-6 animate-fade-in text-gray-900 dark:text-white">
              <h3 className="text-lg font-bold border-b border-gray-200 dark:border-white/10 pb-2">Theme & Display</h3>
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-white/10 rounded-2xl">
                <div>
                  <div className="font-bold text-sm text-gray-900 dark:text-white">{isDarkMode ? 'Dark Mode' : 'Light Mode'} Active</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Toggle app visual style</div>
                </div>
                <button onClick={() => setIsDarkMode(!isDarkMode)} className={`w-12 h-6 rounded-full p-1 transition-colors ${isDarkMode ? 'bg-blue-600' : 'bg-gray-300'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-white/10 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-gray-900 dark:text-white">Background Image</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Set a custom workspace wallpaper</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {wallpaper && <button onClick={() => setWallpaper(null, false)} className="p-2 bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-200"><Trash2 className="w-4 h-4" /></button>}
                    <label className="cursor-pointer px-3 py-2 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold border border-blue-200 dark:border-blue-500/20">
                      <ImageIcon className="w-4 h-4" /> Upload
                      <input type="file" onChange={handleWallpaperChange} accept="image/*" className="hidden" />
                    </label>
                  </div>
                </div>
                {wallpaper && (
                  <div className="pt-3 border-t border-gray-200 dark:border-white/10">
                    <div className="text-xs font-bold mb-2 text-gray-500 dark:text-gray-400 uppercase tracking-widest">Filter Tone</div>
                    <div className="flex flex-wrap gap-2">
                      {TINTS.map(t => <button key={t.value} onClick={() => setWallpaperTint(t.value)} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all ${wallpaperTint === t.value ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 dark:border-white/20 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'}`}>{t.label}</button>)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'chats' && (
             <div className="flex flex-col h-full animate-fade-in text-gray-900 dark:text-white">
             <div className="flex items-center justify-between mb-4 border-b border-gray-200 dark:border-white/10 pb-3">
               <h3 className="text-base font-bold text-gray-900 dark:text-white">Conversations</h3>
               {chatSessions.length > 0 && (
                 <div className="flex items-center gap-2">
                   {isSelectionMode ? (
                     <>
                       <button onClick={toggleSelectAllChats} className="text-xs font-bold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1">{selectedChats.length === chatSessions.length ? <CheckSquare className="w-4 h-4"/> : <Square className="w-4 h-4"/>}</button>
                       <button onClick={() => { setIsSelectionMode(false); setSelectedChats([]); }} className="text-xs font-bold px-2.5 py-1 bg-gray-200 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 rounded-lg">Cancel</button>
                       <button onClick={handleDeleteSelected} disabled={selectedChats.length === 0} className="text-xs font-bold px-2.5 py-1 bg-rose-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /></button>
                     </>
                   ) : <button onClick={() => setIsSelectionMode(true)} className="text-xs font-bold px-2.5 py-1 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 rounded-lg">Manage</button>}
                 </div>
               )}
             </div>
             <div className="flex-1 overflow-y-auto no-scrollbar space-y-2">
               {!user ? <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-sm font-semibold">Sign In to access history.</div> : chatSessions.length === 0 ? <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-sm font-semibold">No chats found.</div> : (
                 <AnimatePresence>
                   {chatSessions.map(chat => {
                     const isSelected = selectedChats.includes(chat.id);
                     const isEditing = editingChatId === chat.id;
                     return (
                       <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} key={chat.id} onClick={() => isSelectionMode ? toggleSelectAllChats() : openOldChat(chat)} className={`group flex items-center justify-between p-3 border rounded-xl cursor-pointer transition-all ${isSelected ? 'bg-blue-50 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/50' : 'bg-gray-50 dark:bg-zinc-950 border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10'}`}>
                         <div className="flex items-center gap-3 overflow-hidden flex-1">
                           {isSelectionMode ? <div className="p-1" onClick={(e) => {e.stopPropagation(); setSelectedChats(prev => prev.includes(chat.id) ? prev.filter(c=>c!==chat.id) : [...prev, chat.id])}}>{isSelected ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4 text-gray-400" />}</div> : <MessageSquare className="w-4 h-4 text-gray-400 shrink-0" />}
                           <div className="truncate pr-2 flex-1">
                             {isEditing ? (
                               <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                 <input type="text" value={newChatTitle} onChange={e => setNewChatTitle(e.target.value)} autoFocus className="bg-white dark:bg-zinc-900 border border-blue-500 rounded px-2 py-0.5 outline-none font-bold text-xs w-full text-black dark:text-white" />
                                 <button onClick={(e) => handleRenameSubmit(chat.id, e)} className="p-1 text-emerald-600"><Check className="w-3.5 h-3.5"/></button>
                               </div>
                             ) : <div className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate">{chat.title}</div>}
                             <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">{formatTimestamp(chat.updatedAt)}</div>
                           </div>
                         </div>
                         {!isSelectionMode && !isEditing && (
                           <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 shrink-0">
                             <button onClick={(e) => { e.stopPropagation(); setEditingChatId(chat.id); setNewChatTitle(chat.title); }} className="p-1.5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 rounded-lg"><Edit2 className="w-3.5 h-3.5" /></button>
                             <button onClick={(e) => handleDeleteSingle(chat.id, e)} className="p-1.5 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                           </div>
                         )}
                       </motion.div>
                     )
                   })}
                 </AnimatePresence>
               )}
             </div>
           </div>
          )}

          {activeTab === 'searches' && (
            <div className="flex flex-col h-full animate-fade-in text-gray-900 dark:text-white">
              <div className="flex items-center justify-between mb-4 border-b border-gray-200 dark:border-white/10 pb-3">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Search Log</h3>
                {groupedSearches.length > 0 && (
                  <div className="flex items-center gap-2">
                    {isSearchSelectionMode ? (
                      <>
                        <button onClick={() => selectedSearches.length === groupedSearches.length ? setSelectedSearches([]) : setSelectedSearches(groupedSearches.map(g => g.query))} className="text-xs font-bold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1">{selectedSearches.length === groupedSearches.length ? <CheckSquare className="w-4 h-4"/> : <Square className="w-4 h-4"/>}</button>
                        <button onClick={() => { setIsSearchSelectionMode(false); setSelectedSearches([]); }} className="text-xs font-bold px-2.5 py-1 bg-gray-200 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 rounded-lg">Cancel</button>
                        <button onClick={handleDeleteSelectedSearches} disabled={selectedSearches.length === 0} className="text-xs font-bold px-2.5 py-1 bg-rose-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /></button>
                      </>
                    ) : <button onClick={() => setIsSearchSelectionMode(true)} className="text-xs font-bold px-2.5 py-1 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 rounded-lg">Manage</button>}
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar space-y-2">
                 {!user ? (
                  <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-sm font-semibold">Sign In to view past searches.</div>
                ) : groupedSearches.length === 0 ? (
                  <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-sm font-semibold">No searches yet.</div>
                ) : (
                  groupedSearches.map((group, idx) => {
                    const isSelected = selectedSearches.includes(group.query);
                    return (
                    <div key={idx} onClick={() => isSearchSelectionMode ? null : setActiveSearchGroup(group)} className={`p-3 bg-gray-50 dark:bg-zinc-950 border rounded-xl transition-all flex justify-between items-center group cursor-pointer ${isSelected ? 'bg-blue-50 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/50' : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/20'}`}>
                      <div className="flex items-center gap-3 overflow-hidden w-full">
                        {isSearchSelectionMode && (
                          <div className="p-1 cursor-pointer shrink-0" onClick={(e) => { e.stopPropagation(); setSelectedSearches(prev => prev.includes(group.query) ? prev.filter(q=>q!==group.query) : [...prev, group.query]) }}>
                            {isSelected ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4 text-gray-400" />}
                          </div>
                        )}
                        <div className="flex-1 flex justify-between items-center gap-4">
                          <div className="flex flex-col truncate pr-2">
                            <h4 className="font-bold text-sm text-blue-700 dark:text-blue-400 capitalize truncate">"{group.query}"</h4>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase mt-0.5">Searched {group.count} time{group.count > 1 ? 's' : ''}</p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{formatTimestamp(group.latest)}</span>
                            {!isSearchSelectionMode && <SearchIcon className="w-4 h-4 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200 transition-colors" />}
                          </div>
                        </div>
                      </div>
                    </div>
                  )})
                )}
              </div>
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="flex flex-col h-full animate-fade-in text-gray-900 dark:text-white">
              <div className="flex items-center justify-between mb-4 border-b border-gray-200 dark:border-white/10 pb-3">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Bookmarks</h3>
                {savedArticles.length > 0 && (
                  <div className="flex items-center gap-2">
                    {isSavedSelectionMode ? (
                      <>
                        <button onClick={() => selectedSaved.length === savedArticles.length ? setSelectedSaved([]) : setSelectedSaved(savedArticles.map(a => a.id))} className="text-xs font-bold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1">{selectedSaved.length === savedArticles.length ? <CheckSquare className="w-4 h-4"/> : <Square className="w-4 h-4"/>}</button>
                        <button onClick={() => { setIsSavedSelectionMode(false); setSelectedSaved([]); }} className="text-xs font-bold px-2.5 py-1 bg-gray-200 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 rounded-lg">Cancel</button>
                        <button onClick={handleDeleteSelectedSaved} disabled={selectedSaved.length === 0} className="text-xs font-bold px-2.5 py-1 bg-rose-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /></button>
                      </>
                    ) : <button onClick={() => setIsSavedSelectionMode(true)} className="text-xs font-bold px-2.5 py-1 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 rounded-lg">Manage</button>}
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
                 {!user ? (
                  <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-sm font-semibold">Sign In to view saved articles.</div>
                ) : savedArticles.length === 0 ? (
                  <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-sm font-semibold">No saved articles yet.</div>
                ) : (
                  savedArticles.map(article => {
                    const isSelected = selectedSaved.includes(article.id);
                    return (
                    <div key={article.id} className={`p-3 sm:p-4 bg-gray-50 dark:bg-zinc-950 border rounded-xl transition-all w-full ${isSelected ? 'bg-blue-50 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/50' : 'border-gray-200 dark:border-white/5'}`}>
                      <div className="flex items-start gap-3 w-full">
                        {isSavedSelectionMode && (
                          <div className="pt-1 cursor-pointer shrink-0" onClick={() => setSelectedSaved(prev => prev.includes(article.id) ? prev.filter(id=>id!==article.id) : [...prev, article.id])}>
                            {isSelected ? <CheckSquare className="w-4 h-4 text-blue-600" /> : <Square className="w-4 h-4 text-gray-400" />}
                          </div>
                        )}
                        <div className="flex-1 w-full">
                          <div className="flex justify-between items-start mb-2 w-full">
                            <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-md uppercase tracking-wider">{article.source}</span>
                            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">{formatTimestamp(article.savedAt)}</span>
                          </div>
                          <h4 className="font-bold text-sm leading-snug mb-2 text-gray-900 dark:text-gray-100 line-clamp-2">{article.title}</h4>
                          {!isSavedSelectionMode && (
                            <div className="flex items-center gap-2 pt-2 mt-2 border-t border-gray-200 dark:border-white/5 w-full">
                              <a href={article.url} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors"><ExternalLink className="w-3.5 h-3.5"/> Read</a>
                              <button onClick={() => handleShare(article)} className="p-1.5 bg-gray-200 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-zinc-700 transition-colors"><Share2 className="w-3.5 h-3.5" /></button>
                              <button onClick={() => toggleSaveArticle(article)} className="p-1.5 bg-rose-100 dark:bg-rose-500/10 text-rose-600 rounded-lg hover:bg-rose-200 dark:hover:bg-rose-500/20 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )})
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 🔥 WIDER & 70VH HEIGHT MODALS FOR SEARCH GROUP 🔥 */}
      <AnimatePresence>
        {activeSearchGroup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 rounded-2xl p-6 w-[95vw] max-w-7xl shadow-2xl flex flex-col h-[70vh]">
              <div className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-white/10 pb-3 shrink-0">
                <h3 className="text-lg font-bold text-blue-700 dark:text-blue-400 capitalize truncate pr-2">"{activeSearchGroup.query}"</h3>
                <button onClick={() => setActiveSearchGroup(null)} className="p-1.5 bg-gray-100 dark:bg-zinc-800 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-gray-300 shrink-0 transition-colors"><X className="w-4 h-4"/></button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar pr-1 w-full">
                {activeSearchGroup.logs.map(log => (
                  <div key={log.id} className="p-4 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-white/5 rounded-xl w-full">
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-bold mb-2">{formatTimestamp(log.timestamp)}</div>
                    {log.linksOpened && log.linksOpened.length > 0 ? (
                      <div className="space-y-1.5 w-full">
                        <span className="font-bold text-[10px] uppercase tracking-widest text-gray-500 dark:text-gray-400 block">Articles Opened:</span>
                        {log.linksOpened.map((link, idx) => (
                          <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="block w-full text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline truncate bg-blue-50 dark:bg-blue-500/5 px-3 py-2 rounded">
                            • {link.title}
                          </a>
                        ))}
                      </div>
                    ) : <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">No external links opened in this session.</div>}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}