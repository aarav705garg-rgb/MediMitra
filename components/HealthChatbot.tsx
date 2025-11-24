import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, MessageCircleQuestion } from 'lucide-react';
import { getHealthBotResponse } from '../services/geminiService';
import { ChatMessage, UserProfile } from '../types';

interface HealthChatbotProps {
  userProfile: UserProfile;
}

const HealthChatbot: React.FC<HealthChatbotProps> = ({ userProfile }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Hello ${userProfile.name || 'Friend'}! I am MediMitra. You can ask me about medicine timings, pregnancy safety, lab reports, or describe symptoms for home remedies. (${userProfile.language})`,
      timestamp: Date.now(),
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Reset welcome message when language changes
  useEffect(() => {
     setMessages([
      {
        id: 'welcome',
        role: 'model',
        text: `Hello ${userProfile.name || 'Friend'}! I am MediMitra. You can ask me about medicine timings, pregnancy safety, lab reports, or describe symptoms for home remedies. (${userProfile.language})`,
        timestamp: Date.now(),
      }
     ]);
  }, [userProfile.language, userProfile.name]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const responseText = await getHealthBotResponse(userMsg.text, userProfile);
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
       // Error handled in service
    } finally {
      setIsTyping(false);
    }
  };

  const suggestionChips = [
    "Can I take aspirin after food?",
    "Remedies for headache",
    "Is paracetamol safe in pregnancy?",
    "High sugar diet tips"
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-500 to-cyan-600 dark:from-teal-700 dark:to-cyan-800 p-4 text-white flex items-center space-x-3">
        <div className="bg-white/20 p-2 rounded-lg">
          <MessageCircleQuestion className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold">MediMitra Assistant</h3>
          <p className="text-xs text-teal-100">24x7 Health Support ({userProfile.language})</p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900/50">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[85%] ${isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'} space-x-2`}>
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-slate-800 dark:bg-slate-600' : 'bg-teal-600 dark:bg-teal-700'}`}>
                  {isUser ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                </div>
                <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  isUser 
                    ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white rounded-tr-none border border-slate-100 dark:border-slate-600' 
                    : 'bg-teal-600 dark:bg-teal-700 text-white rounded-tl-none'
                }`}>
                  {msg.text.split('\n').map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i !== msg.text.split('\n').length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
        {isTyping && (
           <div className="flex justify-start">
             <div className="flex flex-row space-x-2">
                <div className="w-8 h-8 rounded-full bg-teal-600 dark:bg-teal-700 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-teal-50 dark:bg-teal-900/30 p-3 rounded-2xl rounded-tl-none border border-teal-100 dark:border-teal-800">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700">
        {/* Chips */}
        {messages.length < 3 && (
            <div className="flex overflow-x-auto space-x-2 p-3 no-scrollbar">
                {suggestionChips.map((chip, idx) => (
                    <button 
                        key={idx}
                        onClick={() => setInput(chip)}
                        className="whitespace-nowrap bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs px-3 py-1.5 rounded-full border border-teal-100 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-800/50 transition-colors"
                    >
                        {chip}
                    </button>
                ))}
            </div>
        )}

        <div className="p-3">
            <form onSubmit={handleSend} className="flex items-center space-x-2">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about symptoms, medicines, or reports..."
                className="flex-1 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white text-sm rounded-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white dark:focus:bg-slate-800 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="bg-teal-600 dark:bg-teal-700 text-white p-3 rounded-full hover:bg-teal-700 dark:hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
            >
                <Send className="w-4 h-4" />
            </button>
            </form>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mt-2">
             AI can make mistakes. Always consult a doctor for serious concerns.
            </p>
        </div>
      </div>
    </div>
  );
};

export default HealthChatbot;