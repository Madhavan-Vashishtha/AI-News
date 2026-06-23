import { create } from 'zustand';
import { auth, db, doc, getDoc, setDoc, collection, addDoc, updateDoc, serverTimestamp, orderBy, query, getDocs, onAuthStateChanged, signOut, deleteDoc, arrayUnion, where } from '../lib/firebase';

const BACKEND_URL = 'http://localhost:8000/api';

export const useStore = create((set, get) => ({
  isBackendReady: false,
  minSplashDone: false, 
  
  checkBackendHealth: async () => {
    setTimeout(() => set({ minSplashDone: true }), 2000);
    try {
      // 🔥 FIX: Switched to ipwho.is which has NO CORS issues on localhost 🔥
      try {
        const ipRes = await fetch('https://ipwho.is/');
        const ipData = await ipRes.json();
        if (ipData && ipData.success && ipData.country) {
          set({ selectedLocation: ipData.country });
        } else {
          set({ selectedLocation: 'India' });
        }
      } catch (err) {
        set({ selectedLocation: 'India' });
      }

      await get().executeTrendingFetch();
      set({ isBackendReady: true });
    } catch (e) {
      console.error("Backend waking up...");
      setTimeout(() => set({ isBackendReady: true }), 2500); 
    }
  },

  currentView: 'home', 
  setCurrentView: (view) => {
    set({ currentView: view });
    window.history.pushState({ view }, '', `#${view}`);
  },
  
  initRouting: () => {
    const hash = window.location.hash.replace('#', '') || 'home';
    window.history.replaceState({ view: hash }, '', `#${hash}`);
    set({ currentView: hash });

    window.addEventListener('popstate', (e) => {
      if (e.state && e.state.view) set({ currentView: e.state.view });
      else set({ currentView: 'home' });
    });
  },
  
  isDarkMode: localStorage.getItem('nexus_dark') !== 'false',
  setIsDarkMode: (status) => {
    set({ isDarkMode: status });
    localStorage.setItem('nexus_dark', status);
  },
  
  wallpaper: localStorage.getItem('nexus_wallpaper') || null,
  isWallpaperLight: localStorage.getItem('nexus_wall_light') === 'true', 
  wallpaperTint: localStorage.getItem('nexus_tint') || 'bg-black/50', 
  
  setWallpaper: (url, isLight = false) => {
    set({ wallpaper: url, isWallpaperLight: isLight });
    if(url) {
      localStorage.setItem('nexus_wallpaper', url);
      localStorage.setItem('nexus_wall_light', isLight);
    } else {
      localStorage.removeItem('nexus_wallpaper');
      localStorage.removeItem('nexus_wall_light');
    }
  },
  setWallpaperTint: (tint) => {
    set({ wallpaperTint: tint });
    localStorage.setItem('nexus_tint', tint);
  },

  searchQuery: '', setSearchQuery: (query) => set({ searchQuery: query }),
  isProcessing: false, setIsProcessing: (status) => set({ isProcessing: status }),
  cache: {},
  expandedArticle: null, setExpandedArticle: (article) => set({ expandedArticle: article }),

  user: null, setUser: (user) => set({ user }),
  isAuthModalOpen: false, setIsAuthModalOpen: (status) => set({ isAuthModalOpen: status }),
  
  userProfile: { name: '', email: '', phone: '', address: '', dob: '', gender: '', searches: 0, saved: 0, photoUrl: null },
  
  setUserProfile: async (data) => {
    set((state) => ({ userProfile: { ...state.userProfile, ...data } }));
    const uid = get().user?.uid;
    if (uid) {
      try {
        await setDoc(doc(db, "users", uid), data, { merge: true });
      } catch (error) {
        console.error("Error saving profile to Firebase:", error);
      }
    }
  },

  selectedLocation: 'Detecting...', 
  setSelectedLocation: (loc) => { set({ selectedLocation: loc }); if (get().searchQuery && get().currentView === 'workspace') get().executeSearch(get().searchQuery); },
  
  userCity: null,
  setUserCity: (city) => set({ userCity: city }),

  selectedLanguage: 'English', setSelectedLanguage: (lang) => { set({ selectedLanguage: lang }); if (get().searchQuery && get().currentView === 'workspace') get().executeSearch(get().searchQuery); },
  isLocationModalOpen: false, setIsLocationModalOpen: (status) => set({ isLocationModalOpen: status }),

  isChatOpen: false, setIsChatOpen: (status) => set({ isChatOpen: status }),
  chatHistory: [], setChatHistory: (history) => set({ chatHistory: history }),
  currentChatId: null, setCurrentChatId: (id) => set({ currentChatId: id }),
  chatSessions: [], setChatSessions: (sessions) => set({ chatSessions: sessions }),
  isChatting: false,

  searchHistory: [], setSearchHistory: (history) => set({ searchHistory: history }),
  currentSearchLogId: null,

  savedArticles: [], setSavedArticles: (articles) => set({ savedArticles: articles }),
  activeSettingsTab: 'appearance', setActiveSettingsTab: (tab) => set({ activeSettingsTab: tab }),

  trendingTopics: [], searchPlaceholders: [], setTrendingTopics: (t) => set({ trendingTopics: t }),
  weatherData: null, setWeatherData: (d) => set({ weatherData: d }),
  
  articlesData: [], summaryData: null, timelineData: [], debateData: null, factCheckData: [],
  activeTabGlow: 'rgba(59, 130, 246, 0.18)', setActiveTabGlow: (c) => set({ activeTabGlow: c }),

  initAuth: () => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        set({ user });
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          set({ userProfile: { ...get().userProfile, ...userDoc.data() } });
        } else {
          const newProfile = { name: user.displayName || user.email.split('@')[0], email: user.email, photoUrl: user.photoURL || null, dob: '', gender: '', searches: 0, saved: 0 };
          await setDoc(doc(db, "users", user.uid), newProfile);
          set({ userProfile: newProfile });
        }
        get().fetchChatSessions();
        get().fetchSearchHistory();
        get().fetchSavedArticles();
      } else {
        set({ user: null, chatSessions: [], chatHistory: [], searchHistory: [], savedArticles: [], currentChatId: null, userProfile: { name: '', email: '', phone: '', address: '', dob: '', gender: '', searches: 0, saved: 0, photoUrl: null } });
      }
    });
  },

  logoutUser: async () => {
    await signOut(auth);
    set({ user: null, chatSessions: [], chatHistory: [], searchHistory: [], savedArticles: [], currentChatId: null });
    get().setCurrentView('home'); 
  },

  fetchChatSessions: async () => {
    const uid = get().user?.uid;
    if (!uid) return;
    const q = query(collection(db, "users", uid, "chats"), orderBy("updatedAt", "desc"));
    const snapshot = await getDocs(q);
    set({ chatSessions: snapshot.docs.map(d => ({ id: d.id, ...d.data() })) });
  },

  fetchSearchHistory: async () => {
    const uid = get().user?.uid;
    if (!uid) return;
    const q = query(collection(db, "users", uid, "searches"), orderBy("timestamp", "desc"));
    const snapshot = await getDocs(q);
    set({ searchHistory: snapshot.docs.map(d => ({ id: d.id, ...d.data() })) });
  },

  fetchSavedArticles: async () => {
    const uid = get().user?.uid;
    if (!uid) return;
    const q = query(collection(db, "users", uid, "savedArticles"), orderBy("savedAt", "desc"));
    const snapshot = await getDocs(q);
    set({ savedArticles: snapshot.docs.map(d => ({ id: d.id, ...d.data() })) });
  },

  toggleSaveArticle: async (article) => {
    const uid = get().user?.uid;
    if (!uid) { get().setIsAuthModalOpen(true); return; }
    
    const existing = get().savedArticles.find(a => a.url === article.url);
    try {
      if (existing) {
        await deleteDoc(doc(db, "users", uid, "savedArticles", existing.id));
        const newSaved = get().savedArticles.filter(a => a.id !== existing.id);
        set({ savedArticles: newSaved });
        const newCount = Math.max(0, get().userProfile.saved - 1);
        await updateDoc(doc(db, "users", uid), { saved: newCount });
        set(state => ({ userProfile: { ...state.userProfile, saved: newCount } }));
      } else {
        const docRef = await addDoc(collection(db, "users", uid, "savedArticles"), { ...article, savedAt: serverTimestamp() });
        const newSaved = [{ id: docRef.id, ...article, savedAt: { seconds: Math.floor(Date.now() / 1000) } }, ...get().savedArticles];
        set({ savedArticles: newSaved });
        const newCount = get().userProfile.saved + 1;
        await updateDoc(doc(db, "users", uid), { saved: newCount });
        set(state => ({ userProfile: { ...state.userProfile, saved: newCount } }));
      }
    } catch (e) { console.error("Save toggle failed", e); }
  },

  deleteChats: async (chatIds) => {
    const uid = get().user?.uid;
    if (!uid || !chatIds || chatIds.length === 0) return;
    try {
      for (const id of chatIds) await deleteDoc(doc(db, "users", uid, "chats", id));
      set({ chatSessions: get().chatSessions.filter(chat => !chatIds.includes(chat.id)) });
      if (chatIds.includes(get().currentChatId)) set({ currentChatId: null, chatHistory: [] });
    } catch (error) { console.error(error); }
  },

  renameChat: async (chatId, newTitle) => {
    const uid = get().user?.uid;
    if (!uid || !chatId || !newTitle) return;
    try {
      await updateDoc(doc(db, "users", uid, "chats", chatId), { title: newTitle });
      get().fetchChatSessions();
    } catch (error) { console.error(error); }
  },

  logSearchActivity: async (type, value) => {
    const uid = get().user?.uid;
    const logId = get().currentSearchLogId;
    if (!uid || !logId) return;
    try {
      if (type === 'link') {
        await updateDoc(doc(db, "users", uid, "searches", logId), { linksOpened: arrayUnion(value) });
      } else if (type === 'mode') {
        await updateDoc(doc(db, "users", uid, "searches", logId), { modesRead: arrayUnion(value) });
      }
      get().fetchSearchHistory();
    } catch (e) {}
  },

  executeSearch: async (queryStr) => {
    set({ 
      searchQuery: queryStr, 
      isProcessing: true,
      articlesData: [], 
      summaryData: null, 
      timelineData: [], 
      debateData: null, 
      factCheckData: [] 
    });
    get().setCurrentView('workspace');
    
    const uid = get().user?.uid;
    if (uid) {
      try {
        const docRef = await addDoc(collection(db, "users", uid, "searches"), { query: queryStr, timestamp: serverTimestamp(), linksOpened: [], modesRead: [] });
        set({ currentSearchLogId: docRef.id });
        get().fetchSearchHistory();
      } catch(e) {}
    }

    const cacheKey = `${queryStr}_${get().selectedLocation}_${get().selectedLanguage}`.toLowerCase();
    
    if (get().cache[cacheKey]) {
      const resultData = get().cache[cacheKey];
      set({ ...resultData, isProcessing: false });
      return;
    }

    try {
      const globalCacheRef = collection(db, "global_searches");
      const cacheQ = query(globalCacheRef, where("cacheKey", "==", cacheKey));
      const querySnapshot = await getDocs(cacheQ);
      if (!querySnapshot.empty) {
        const cachedDoc = querySnapshot.docs[0].data();
        if (Date.now() - cachedDoc.savedAt < 600000) { 
          const resultData = cachedDoc.data;
          set(state => ({ ...resultData, cache: { ...state.cache, [cacheKey]: resultData }, isProcessing: false }));
          return;
        }
      }
    } catch(e) {}

    try {
      const res = await fetch(`${BACKEND_URL}/analyze?q=${encodeURIComponent(queryStr)}&city=${encodeURIComponent(get().selectedLocation)}&lang=${encodeURIComponent(get().selectedLanguage)}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data && !data.error) {
        const resultData = { articlesData: data.articles || [], summaryData: data.summary, timelineData: data.timeline || [], debateData: data.debate, factCheckData: data.factCheck || [] };
        set(state => ({ ...resultData, cache: { ...state.cache, [cacheKey]: resultData } }));
        
        try { await addDoc(collection(db, "global_searches"), { cacheKey: cacheKey, data: resultData, savedAt: Date.now() }); } catch(e) {}

        if (uid) {
          const newCount = get().userProfile.searches + 1;
          await updateDoc(doc(db, "users", uid), { searches: newCount });
          set(state => ({ userProfile: { ...state.userProfile, searches: newCount } }));
        }
      } else {
        set({ summaryData: `Analysis failed: ${data.error}` });
      }
    } catch (e) { 
      set({ summaryData: `Analysis failed to connect to backend.` }); 
    } finally { 
      set({ isProcessing: false }); 
    }
  },

  executeChat: async (message) => {
    const userMsg = { role: 'user', text: message };
    set((state) => ({ chatHistory: [...state.chatHistory, userMsg], isChatting: true }));
    try {
      const res = await fetch(`${BACKEND_URL}/chat`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, city: get().selectedLocation, history: get().chatHistory.slice(0, -1) })
      });
      const data = await res.json();
      const aiMsg = { role: 'ai', text: data.reply };
      const newHistory = [...get().chatHistory, aiMsg];
      set({ chatHistory: newHistory });

      const uid = get().user?.uid;
      if (uid) {
        let chatId = get().currentChatId;
        if (!chatId) {
          const docRef = await addDoc(collection(db, "users", uid, "chats"), { title: message.substring(0, 30) + "...", messages: newHistory, updatedAt: serverTimestamp() });
          set({ currentChatId: docRef.id });
        } else {
          await updateDoc(doc(db, "users", uid, "chats", chatId), { messages: newHistory, updatedAt: serverTimestamp() });
        }
        get().fetchChatSessions();
      }
    } catch (e) { set((state) => ({ chatHistory: [...state.chatHistory, { role: 'ai', text: "Connection error." }] })); } 
    finally { set({ isChatting: false }); }
  },

  executeWeatherFetch: async (lat, lon, city) => {
    if (!lat || !lon || !city) return;
    try {
      const res = await fetch(`${BACKEND_URL}/weather?lat=${lat}&lon=${lon}&city=${encodeURIComponent(city)}`);
      const data = await res.json();
      if (data && !data.error) set({ weatherData: data });
    } catch (e) {}
  },
  executeTrendingFetch: async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/trending`);
      const data = await res.json();
      if (data.trending_topics) set({ trendingTopics: data.trending_topics, searchPlaceholders: data.placeholders });
    } catch (e) {}
  }
}));