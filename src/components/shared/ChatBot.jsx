import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, User, Sparkles, PlusCircle, History, MessageSquare } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function ChatBot() {
  const { isChatOpen, setIsChatOpen, chatHistory, setChatHistory, setCurrentChatId, executeChat, isChatting, chatSessions } = useStore();
  const [inputVal, setInputVal] = useState('');
  const [showRecent, setShowRecent] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isChatOpen && !showRecent) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isChatting, isChatOpen, showRecent]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputVal.trim() && !isChatting) {
      executeChat(inputVal);
      setInputVal('');
      setShowRecent(false);
    }
  };

  const handleNewChat = () => { setChatHistory([]); setCurrentChatId(null); setShowRecent(false); };
  const loadOldChat = (chat) => { setChatHistory(chat.messages || []); setCurrentChatId(chat.id); setShowRecent(false); };

  return (
    <AnimatePresence>
      {isChatOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-2 sm:p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
            // 🔥 WIDTH INCREASED FOR DESKTOP 🔥
            className="w-full max-w-4xl lg:max-w-5xl h-[90vh] sm:h-[85vh] max-h-[900px] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-gray-900 dark:text-gray-100 relative"
          >
            {/* Gemini-Style AI Background Glow */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-500/10 via-purple-500/5 to-transparent pointer-events-none -z-10" />

            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-white/5 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-xl shadow-lg shadow-blue-500/20">
                  <Sparkles className="w-5 h-5 text-white animate-pulse" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">Nexus Assistant</h3>
                  <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Context Aware Engine</p>
                </div>
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                <button onClick={handleNewChat} className="p-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors" title="New Chat"><PlusCircle className="w-5 h-5" /></button>
                <button onClick={() => setShowRecent(!showRecent)} className={`p-2 rounded-xl transition-colors ${showRecent ? 'bg-gray-200 dark:bg-white/10' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`} title="Recent Chats"><History className="w-5 h-5" /></button>
                <button onClick={() => setIsChatOpen(false)} className="p-2 text-gray-500 dark:text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors"><X className="w-6 h-6" /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 no-scrollbar z-10">
              {showRecent ? (
                <div className="animate-fade-in space-y-2">
                  <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">Saved Conversations</h4>
                  {chatSessions.length === 0 ? <p className="text-gray-500 dark:text-gray-400 text-sm">No saved chats found.</p> : chatSessions.map(chat => (
                    <div key={chat.id} onClick={() => loadOldChat(chat)} className="flex items-center gap-3 p-3 bg-white/80 dark:bg-zinc-900/80 border border-gray-200 dark:border-white/5 hover:border-blue-500/30 dark:hover:border-blue-500/30 rounded-xl cursor-pointer transition-all shadow-sm">
                      <div className="p-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg"><MessageSquare className="w-4 h-4" /></div>
                      <div><div className="font-bold text-sm text-gray-900 dark:text-gray-100">{chat.title}</div><div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase mt-0.5">{new Date(chat.updatedAt?.seconds * 1000).toLocaleDateString()}</div></div>
                    </div>
                  ))}
                </div>
              ) : (
                chatHistory.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-4">
                    <div className="p-4 bg-gradient-to-tr from-blue-500/20 to-purple-500/20 rounded-3xl animate-pulse"><Bot className="w-12 h-12 text-blue-600 dark:text-blue-400" /></div>
                    <p className="text-sm font-semibold text-center tracking-wide text-gray-600 dark:text-gray-400">How can I assist you today?</p>
                  </div>
                ) : (
                  <>
                    {chatHistory.map((msg, index) => (
                      <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} key={index} className={`flex gap-3 sm:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`p-2 rounded-2xl shrink-0 h-fit shadow-md ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-zinc-800 text-blue-600 dark:text-blue-400 border border-gray-200 dark:border-white/5'}`}>
                          {msg.role === 'user' ? <User className="w-4 h-4 sm:w-5 sm:h-5" /> : <Bot className="w-4 h-4 sm:w-5 sm:h-5" />}
                        </div>
                        <div className={`px-4 sm:px-5 py-3 sm:py-4 rounded-3xl max-w-[85%] text-sm leading-relaxed font-medium shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/5 rounded-tl-sm text-gray-800 dark:text-gray-200'}`}>
                          {msg.text}
                        </div>
                      </motion.div>
                    ))}
                    {isChatting && (
                      <div className="flex gap-3 sm:gap-4">
                        <div className="p-2 bg-gray-100 dark:bg-zinc-800 border border-gray-200 dark:border-white/5 rounded-2xl h-fit shadow-md"><Bot className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" /></div>
                        <div className="bg-white dark:bg-zinc-900 px-5 py-4 rounded-3xl rounded-tl-sm border border-gray-200 dark:border-white/5 flex items-center gap-2 shadow-sm">
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                          <div className="w-2 h-2 bg-purple-500 rounded-full animate-ping [animation-delay:0.2s]"></div>
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping [animation-delay:0.4s]"></div>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </>
                )
              )}
            </div>

            <div className="p-3 sm:p-5 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg border-t border-gray-200 dark:border-white/5 z-10">
              <form onSubmit={handleSubmit} className="flex items-center gap-2 sm:gap-3 bg-gray-100 dark:bg-zinc-950 border border-gray-200 dark:border-white/10 rounded-2xl p-1.5 focus-within:border-blue-500/50 transition-colors shadow-inner">
                <input 
                  type="text" value={inputVal} onChange={(e) => setInputVal(e.target.value)} disabled={showRecent}
                  placeholder={showRecent ? "Close history to type..." : "Ask me anything..."} 
                  className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white/30 text-sm sm:text-base px-3 sm:px-4 py-2 outline-none disabled:opacity-50"
                />
                <button type="submit" disabled={isChatting || !inputVal.trim() || showRecent} className="p-2 sm:p-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl transition-all shadow-md active:scale-95">
                  <Send className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5" />
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}