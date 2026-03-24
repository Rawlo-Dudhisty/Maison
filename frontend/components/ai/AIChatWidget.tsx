'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { aiChatApi } from '@/lib/api';

interface Message { role: 'user' | 'assistant'; content: string; products?: any[]; }

export default function AIChatWidget() {
  const [open, setOpen]       = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi! I'm your Maison AI Stylist ✨ Ask me anything about fashion, outfits, or styling tips!" }
  ]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(m => [...m, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const history = messages.slice(-8).map(m => ({ role: m.role, content: m.content }));
      const res = await aiChatApi.chat({ message: userMsg, history });
      setMessages(m => [...m, { role: 'assistant', content: res.data.reply, products: res.data.products }]);
    } catch {
      setMessages(m => [...m, { role: 'assistant', content: "Sorry, I'm having trouble right now. Please try again!" }]);
    } finally {
      setLoading(false);
    }
  };

  const QUICK = ['Style me for a wedding', 'Best ethnic wear under ₹3000', 'What\'s trending this season?', 'Outfit for office'];

  return (
    <>
      {/* Trigger button */}
      <button id="ai-chat-btn" onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-ink text-white shadow-2xl flex items-center justify-center hover:bg-maison-500 transition-colors text-2xl">
        ✨
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.85, y: 20 }}
            className="fixed bottom-24 right-6 z-50 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-stone-100 flex flex-col overflow-hidden"
            style={{ height: 520 }}>

            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-ink text-white">
              <div className="w-8 h-8 rounded-full bg-maison-400 flex items-center justify-center text-sm">✨</div>
              <div>
                <p className="font-body text-sm font-bold">Maison AI Stylist</p>
                <p className="font-body text-[10px] text-white/60">Powered by LangChain + GPT-4</p>
              </div>
              <button onClick={() => setOpen(false)} className="ml-auto text-white/60 hover:text-white">✕</button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${msg.role === 'user' ? 'bg-ink text-white rounded-br-sm' : 'bg-white text-ink shadow-sm rounded-bl-sm border border-stone-100'}`}>
                    <p className="font-body text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    {msg.products && msg.products.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        {msg.products.slice(0, 2).map((p: any) => (
                          <div key={p.id} className="flex items-center gap-2 bg-stone-50 rounded-lg p-2 border border-stone-100">
                            <img src={p.images?.[0]} alt={p.name} className="w-10 h-12 object-cover rounded" />
                            <div>
                              <p className="font-body text-[10px] font-bold text-maison-400">{p.brand_name}</p>
                              <p className="font-body text-xs font-semibold">{p.name}</p>
                              <p className="font-body text-xs font-bold">₹{p.price?.toLocaleString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-stone-100 shadow-sm rounded-2xl rounded-bl-sm px-4 py-3">
                    <div className="flex gap-1">
                      {[0,1,2].map(i => <div key={i} className="w-1.5 h-1.5 bg-maison-400 rounded-full animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick prompts */}
            {messages.length <= 1 && (
              <div className="px-3 py-2 bg-white border-t border-stone-100 flex gap-2 overflow-x-auto">
                {QUICK.map(q => (
                  <button key={q} onClick={() => { setInput(q); }} className="text-[10px] font-body whitespace-nowrap bg-maison-50 text-maison-600 border border-maison-200 px-2.5 py-1.5 rounded-full hover:bg-maison-100 transition-colors flex-shrink-0">{q}</button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="flex items-center gap-2 px-3 py-3 border-t bg-white">
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="Ask about styles, outfits…"
                className="flex-1 text-xs font-body border border-stone-200 rounded-full px-4 py-2.5 focus:outline-none focus:border-maison-400" />
              <button onClick={send} disabled={loading || !input.trim()}
                className="w-9 h-9 rounded-full bg-ink text-white flex items-center justify-center disabled:opacity-40 hover:bg-maison-500 transition-colors text-sm">
                ➤
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
