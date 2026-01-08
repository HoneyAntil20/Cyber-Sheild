import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, User, Sparkles, Trash2, RefreshCw } from 'lucide-react';
import { getBotResponse, SystemData } from '../data/chatbotRules';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const API_BASE_URL = '/api';

export const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [systemData, setSystemData] = useState<SystemData | undefined>(undefined);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getHeaders = () => {
    const token = localStorage.getItem('v_iot_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  };

  const fetchHistory = useCallback(async () => {
    try {
      setLoadingHistory(true);
      const res = await fetch(`${API_BASE_URL}/chatbot/messages`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (data.length === 0) {
          // Add initial welcome if no history
          const welcome = {
            id: '1',
            text: "V-IOT SHIELD Intelligence Unit online. Authorized administrator identified. How can I assist with your network security today?",
            sender: 'bot' as const,
            timestamp: new Date(),
          };
          setMessages([welcome]);
        } else {
          setMessages(data.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          })));
        }
      }
    } catch (e) {
      console.error('Failed to fetch chat history', e);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  // Fetch real-time system data for the bot
  useEffect(() => {
    fetchHistory();
    const fetchSystemStatus = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/chatbot/status`, { headers: getHeaders() });
        if (res.ok) {
          const data = await res.json();
          setSystemData(data);
        }
      } catch (e) {
        console.error('Bot failed to connect to status gateway');
      }
    };

    fetchSystemStatus();
    const interval = setInterval(fetchSystemStatus, 10000); 
    return () => clearInterval(interval);
  }, [fetchHistory]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const saveMessage = async (text: string, sender: 'user' | 'bot') => {
    try {
      const res = await fetch(`${API_BASE_URL}/chatbot/messages`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ text, sender })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.error('Failed to save message', e);
    }
    return null;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userText = input.trim();
    setInput('');
    setIsTyping(true);

    const savedUserMsg = await saveMessage(userText, 'user');
    if (savedUserMsg) {
      setMessages(prev => [...prev, {
        ...savedUserMsg,
        timestamp: new Date(savedUserMsg.timestamp)
      }]);
    } else {
      // Fallback if save fails
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: userText,
        sender: 'user',
        timestamp: new Date()
      }]);
    }

    // Call backend API for AI response (Ollama)
    try {
      const chatResponse = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ 
          message: userText, 
          history: messages.slice(-10).map(m => ({ sender: m.sender, text: m.text }))
        })
      });

      let botResponseText;
      if (chatResponse.ok) {
        const data = await chatResponse.json();
        botResponseText = data.result || "AI unit returned a successful signal but the content was empty. This usually happens when the model is still initializing. Please try again in a moment.";
      } else {
        // Attempt to get error message from JSON if possible
        let errorMsg = "Primary AI link offline.";
        try {
          const errorData = await chatResponse.json();
          errorMsg = errorData.result || errorMsg;
        } catch (e) { /* ignore */ }
        
        console.warn('AI Backend Error:', errorMsg);
        botResponseText = errorMsg + " Falling back to rule-based analysis: " + getBotResponse(userText, systemData);
      }

      const savedBotMsg = await saveMessage(botResponseText, 'bot');
      
      if (savedBotMsg) {
        setMessages(prev => [...prev, {
          ...savedBotMsg,
          timestamp: new Date(savedBotMsg.timestamp)
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          text: botResponseText,
          sender: 'bot',
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      console.error('AI Chat Error:', error);
      const botResponseText = getBotResponse(userText, systemData);
      const savedBotMsg = await saveMessage(botResponseText, 'bot');
      
      if (savedBotMsg) {
        setMessages(prev => [...prev, {
          ...savedBotMsg,
          timestamp: new Date(savedBotMsg.timestamp)
        }]);
      }
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = async () => {
    if (window.confirm('Clear all secure communication logs?')) {
      try {
        await fetch(`${API_BASE_URL}/chatbot/messages`, {
          method: 'DELETE',
          headers: getHeaders()
        });
        const initialMessage: Message = {
          id: Date.now().toString(),
          text: "Logs purged. V-IOT SHIELD Intelligence Unit restarted. How can I assist?",
          sender: 'bot',
          timestamp: new Date(),
        };
        setMessages([initialMessage]);
      } catch (e) {
        console.error('Failed to clear chat', e);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      <div className="bg-bg-panel/50 backdrop-blur-xl border-b border-primary/20 px-8 py-6 shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg relative group">
              <div className="absolute inset-0 bg-primary/30 blur-md rounded-lg animate-pulse"></div>
              <Bot className="w-6 h-6 text-primary relative z-10 group-hover:animate-glitch" />
            </div>
            <div>
              <h1 className="text-text-main text-2xl font-bold flex items-center gap-2 cyber-text">
                V-IOT Intelligence
                <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded border border-primary/30 uppercase tracking-[0.2em] animate-pulse">Advanced</span>
              </h1>
              <p className="text-primary/70 text-[10px] font-bold uppercase tracking-widest">Neural Analysis Gateway</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleClearChat}
              className="p-2 text-text-sub hover:text-red transition-colors rounded-lg hover:bg-red/10 group"
              title="Clear History"
            >
              <Trash2 className="w-5 h-5 group-active:scale-90" />
            </button>
            <div className="flex items-center gap-2 text-[10px] font-bold text-success uppercase tracking-tighter border border-success/20 px-2 py-1 rounded bg-success/5">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
              System Active
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
        {loadingHistory ? (
          <div className="flex justify-center py-10">
            <RefreshCw className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              <div
                className={`flex gap-3 max-w-[80%] ${
                  message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.sender === 'user' ? 'bg-primary shadow-[0_0_10px_rgba(0,234,255,0.4)]' : 'bg-bg-card border border-border'
                  }`}
                >
                  {message.sender === 'user' ? (
                    <User className="w-5 h-5 text-white" />
                  ) : (
                    <Bot className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div
                  className={`p-4 rounded-2xl relative group shadow-lg ${
                    message.sender === 'user'
                      ? 'bg-gradient-to-br from-primary to-blue text-white rounded-tr-none glow-primary'
                      : 'glass-panel border-primary/20 text-text-main rounded-tl-none'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-line">{message.text}</p>
                  <div className={`flex items-center gap-2 mt-2 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <span
                      className={`text-[10px] ${
                        message.sender === 'user' ? 'text-white/70' : 'text-text-sub'
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
        
        {isTyping && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className="flex gap-3 items-center">
              <div className="w-8 h-8 rounded-full bg-bg-card border border-border flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div className="bg-bg-card/30 backdrop-blur-md border border-border p-4 rounded-2xl rounded-tl-none flex gap-1">
                <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-8 pt-0">
        <form
          onSubmit={handleSendMessage}
          className="bg-bg-card/30 backdrop-blur-md border border-border rounded-xl p-2 flex gap-2 shadow-lg"
        >
          <div className="flex-1 relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Query system protocols (devices, security, AI)..."
              className="w-full bg-transparent border-none focus:ring-0 text-text-main px-4 py-2 placeholder:text-text-sub/50"
              disabled={isTyping}
            />
            <Sparkles className="absolute right-4 w-4 h-4 text-primary/30 pointer-events-none" />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-bold text-xs uppercase tracking-widest"
          >
            {isTyping ? <RefreshCw className="w-4 h-4 animate-spin" /> : (
              <>
                Analyze
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
        <p className="text-[10px] text-center text-text-sub mt-4 uppercase tracking-widest opacity-50">
          Internal Secure Protocol • Version 2.6.0-REALTIME
        </p>
      </div>
    </div>
  );
};
