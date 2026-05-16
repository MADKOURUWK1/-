import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Leaf, Sparkles, Smile, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Message = {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "ماااااء! 🐐 أهلاً يا معلم 🚬 أنا معزة بوت 🐐 أذكى معزة اصطناعيه. يا تري جبت معاك برسيم طازة 🫠",
      sender: "bot",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText;
    const newUserMsg: Message = {
      id: Date.now(),
      text: userText,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputText("");
    setIsTyping(true);

    try {
      // Get conversation history formatted for the backend
      const history = messages
        .filter(msg => msg.id !== 1) // maybe ignore the initial greeting or keep it, let's keep it but formatted
        .map(msg => ({
          role: msg.sender === 'user' ? 'user' : 'model',
          text: msg.text
        }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, history })
      });

      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();

      const newBotMsg: Message = {
        id: Date.now(),
        text: data.text || data.error,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, newBotMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: Date.now(),
        text: "معلش يا زميلي، الدماغ فصلت دلوقتي، راجع لك كمان شوية.",
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-[100dvh] bg-black selection:bg-green-500 selection:text-black overflow-hidden relative">
      
      {/* Background funny decorative 3D Goats (Using mix-blend-screen to hide the black background and make them look like 3D models) */}
      <img src="https://image.pollinations.ai/prompt/3d%20clay%20toy%20figure%20funny%20goat%20smoking%20hookah%20shisha%20black%20background?width=800&height=800&nologo=true"
           className="absolute bottom-0 md:bottom-10 left-[-20%] md:left-5 w-72 h-72 md:w-96 md:h-96 object-contain opacity-40 mix-blend-screen pointer-events-none z-0 hover:opacity-80 transition-all duration-500" alt="Goat Hookah" />

      <img src="https://image.pollinations.ai/prompt/3d%20clay%20toy%20figure%20funny%20goat%20playing%20mobile%20game%20smartphone%20black%20background?width=800&height=800&nologo=true"
           className="hidden md:block absolute top-10 right-[-10%] w-80 h-80 object-contain opacity-40 mix-blend-screen pointer-events-none z-0 hover:opacity-80 transition-all duration-500 hover:scale-105" alt="Gamer goat" />

      <div className="w-full max-w-4xl mx-auto flex flex-col h-full bg-neutral-900/70 backdrop-blur-xl md:my-6 md:h-[calc(100dvh-3rem)] md:rounded-3xl border-0 md:border-4 border-green-500/30 goat-3d-shadow relative z-10 overflow-hidden shadow-2xl">
        
        {/* Header */}
        <header className="bg-gradient-to-r from-neutral-800 to-neutral-900 p-3 md:p-4 border-b-2 border-green-600/50 flex items-center justify-between shrink-0 shadow-lg z-20">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="relative">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-full border-2 md:border-4 border-green-500 overflow-hidden bg-black shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                <img 
                  src="https://image.pollinations.ai/prompt/3d%20clay%20figure%20funny%20thug%20goat%20face%20with%20sunglasses%20black%20background?width=400&height=400&nologo=true" 
                  alt="Goat Avatar" 
                  className="w-full h-full object-cover mix-blend-screen scale-110"
                />
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 md:w-4 md:h-4 bg-green-500 border-2 border-neutral-800 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]"></div>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-wide shadow-green-900 drop-shadow-lg">
                معزة بوت <span className="text-lg md:text-xl">🐐</span>
              </h1>
              <p className="text-green-400 text-xs md:text-sm font-medium flex items-center gap-1 mt-0.5">
                <Sparkles size={12} /> متصل ومروق...
              </p>
            </div>
          </div>
          
          <button className="text-gray-400 hover:text-green-400 transition-colors p-2 bg-neutral-800 rounded-xl border border-neutral-700" title="معلومات">
            <Info size={20} className="md:w-6 md:h-6" />
          </button>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth custom-scrollbar relative z-10 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')] bg-opacity-20 text-white">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex flex-col max-w-[85%] md:max-w-[75%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div 
                    className={`
                      px-4 py-2.5 md:px-5 md:py-3 rounded-2xl text-base md:text-lg font-semibold relative
                      ${msg.sender === 'user' 
                        ? 'bg-green-700 text-white rounded-tr-none border-2 border-green-600 user-msg-shadow' 
                        : 'bg-neutral-800 text-green-400 rounded-tl-none border-2 border-neutral-700 bot-msg-shadow'}
                    `}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] md:text-xs text-gray-500 font-medium mt-1 mx-2">{msg.timestamp}</span>
                </div>
              </motion.div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex justify-start"
              >
                <div className="bg-neutral-800 border-2 border-neutral-700 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-2 bot-msg-shadow max-w-[100px]">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-2 md:p-5 bg-neutral-900 border-t-2 border-neutral-800 z-20 shrink-0 pb-safe">
          <form 
            onSubmit={handleSend} 
            className="flex items-end gap-2 md:gap-4 bg-neutral-800 border-2 border-neutral-700 rounded-3xl p-1.5 md:p-2 focus-within:border-green-500 focus-within:ring-4 focus-within:ring-green-900/50 transition-all"
          >
            <button type="button" className="p-2 md:p-3 text-gray-500 hover:text-green-500 transition-colors shrink-0">
               <Smile size={22} className="md:w-6 md:h-6" />
            </button>
            
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="اكتب رسالتك للمعلّم..."
              className="flex-1 bg-transparent resize-none max-h-24 min-h-[40px] py-2 md:py-3 text-base text-white placeholder-gray-500 font-semibold focus:outline-none overflow-y-auto leading-relaxed"
              rows={1}
            />
            
            <button
              type="submit"
              disabled={!inputText.trim()}
              className={`
                p-2 md:px-6 md:py-3 rounded-[1.2rem] flex items-center justify-center gap-2 shrink-0
                font-bold text-black transition-all
                ${inputText.trim() ? 'bg-green-500 hover:bg-green-400 btn-3d' : 'bg-neutral-700 text-neutral-500 cursor-not-allowed'}
              `}
            >
              <Send size={20} className="md:ms-1 rotate-180" />
              <span className="hidden md:inline">إرسال 🌿</span>
            </button>
          </form>
          <div className="text-center mt-1.5 md:mt-2 text-[10px] md:text-xs font-medium text-neutral-500">
            معزة بوت ممكن يهبد، متخدش كلامه جد ثقة.
          </div>
        </div>
      </div>
      
      {/* CSS for custom scrollbar globally */}
      <style>{`
        /* iOS padding for bottom edge */
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 12px); }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #22c55e;
          border-radius: 20px;
        }
      `}</style>
    </div>
  );
}
