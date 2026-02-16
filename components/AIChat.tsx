

import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, ShieldCheck, Search, Box, FileText, Wrench, PhoneCall, ThumbsUp, ThumbsDown } from 'lucide-react';

const AIChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'ai' | 'system', text: string, actions?: boolean}[]>([
    { role: 'ai', text: 'Здравствуйте! Я ваш ИИ-помощник BuildMarket. Чем могу помочь сегодня?', actions: true }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [escalated, setEscalated] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const toggleChat = () => setIsOpen(!isOpen);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (text: string = input) => {
    if (!text.trim()) return;

    const userMsg = text;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsTyping(true);

    // AI Response Logic (Simulated)
    setTimeout(() => {
      let response = "";
      let showActions = false;

      const lowerMsg = userMsg.toLowerCase();

      if (escalated) {
        response = "Оператор ответит вам в ближайшее время. Ваша позиция в очереди: 1.";
      } 
      // Scenario 1: Search
      else if (lowerMsg.includes('найти') || lowerMsg.includes('купить') || lowerMsg.includes('цена') || lowerMsg.includes('цемент') || lowerMsg.includes('кирпич')) {
        response = "Я нашел несколько предложений по вашему запросу. В нашем каталоге более 15 поставщиков этой категории. Хотите отфильтровать по региону или цене?";
      } 
      // Scenario 2: Status
      else if (lowerMsg.includes('статус') || lowerMsg.includes('заказ') || lowerMsg.includes('где')) {
        response = "Чтобы проверить статус, подскажите номер заказа (например, #2025XX). Вы также можете посмотреть детали в Личном кабинете.";
      }
      // Scenario 3: Documents
      else if (lowerMsg.includes('документ') || lowerMsg.includes('счет') || lowerMsg.includes('акт') || lowerMsg.includes('накладная')) {
        response = "Все закрывающие документы (Счет-фактура, Накладная) доступны в разделе 'Документы' вашего личного кабинета. Вы можете скачать их в формате PDF с ЭЦП.";
      }
      // Scenario 4: Support / Escalation
      else if (lowerMsg.includes('оператор') || lowerMsg.includes('человек') || lowerMsg.includes('срочно') || lowerMsg.includes('проблема')) {
        response = "Переключаю вас на специалиста поддержки. Пожалуйста, ожидайте...";
        setEscalated(true);
      }
      // Scenario 5: Safety Warning
      else if (lowerMsg.includes('телефон') || lowerMsg.includes('ватсап') || lowerMsg.includes('номер')) {
        response = "Внимание! Обмен контактами до заключения сделки запрещен. Пожалуйста, ведите переписку только в этом чате для вашей безопасности и сохранения гарантий платформы.";
      }
      // Default
      else {
        response = "Я пока учусь и могу не знать ответа на этот вопрос. Попробуйте выбрать одну из тем ниже или позовите оператора.";
        showActions = true;
      }

      setMessages(prev => [...prev, { role: 'ai', text: response, actions: showActions }]);
      setIsTyping(false);
    }, 1500);
  };

  const QuickActionBtn = ({ icon: Icon, label, onClick }: { icon: any, label: string, onClick: () => void }) => (
    <button 
      onClick={onClick}
      className="flex items-center gap-2 bg-white border border-blue-200 text-blue-700 px-3 py-2 rounded-lg text-xs hover:bg-blue-50 transition w-full text-left"
    >
      <Icon size={14} />
      {label}
    </button>
  );

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={toggleChat}
          className="fixed bottom-6 right-6 bg-[#1565C0] text-white p-4 rounded-full shadow-lg hover:bg-blue-800 transition z-50 flex items-center gap-2 animate-bounce-subtle"
        >
          <MessageCircle size={24} />
          <span className="font-medium hidden md:inline">Помощник</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-80 md:w-96 h-[550px] bg-white rounded-xl shadow-2xl border border-gray-200 z-50 flex flex-col font-sans">
          {/* Header */}
          <div className="bg-[#1565C0] text-white p-4 rounded-t-xl flex justify-between items-center shadow-md">
            <div className="flex items-center gap-3">
              <div className="bg-white p-1.5 rounded-full text-[#1565C0]">
                <Bot size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm">BuildMarket AI</h3>
                <p className="text-xs text-blue-200 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Онлайн 24/7
                </p>
              </div>
            </div>
            <button onClick={toggleChat} className="text-blue-100 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {/* Warning Banner */}
          <div className="bg-red-50 p-2 text-[10px] text-red-800 text-center border-b border-red-100 flex items-center justify-center gap-1 leading-tight">
            <ShieldCheck size={12} className="text-red-600"/>
            <span>Безопасность: Ведите переписку только в чате сайта!</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
                  <div 
                    className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-[#1565C0] text-white rounded-br-sm' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
                
                {/* AI Actions / Feedback */}
                {msg.role === 'ai' && (
                  <div className="mt-1 flex flex-col gap-2 w-full max-w-[85%]">
                     {/* Feedback for AI messages */}
                     {/* <div className="flex gap-2 justify-start text-gray-400">
                        <button className="hover:text-green-600"><ThumbsUp size={12}/></button>
                        <button className="hover:text-red-600"><ThumbsDown size={12}/></button>
                     </div> */}
                     
                     {/* Quick Action Menu (shown on first msg or default) */}
                     {msg.actions && (
                       <div className="grid grid-cols-2 gap-2 mt-2">
                          <QuickActionBtn icon={Search} label="Найти товар" onClick={() => handleSend("Помоги найти товар")} />
                          <QuickActionBtn icon={Box} label="Статус заказа" onClick={() => handleSend("Где мой заказ?")} />
                          <QuickActionBtn icon={FileText} label="Документы" onClick={() => handleSend("Нужны документы")} />
                          <QuickActionBtn icon={PhoneCall} label="Оператор" onClick={() => handleSend("Позови оператора")} />
                       </div>
                     )}
                  </div>
                )}
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-200 px-4 py-2 rounded-2xl rounded-bl-sm text-gray-500 text-xs flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Задайте вопрос..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1565C0] transition"
              />
              <button 
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className="bg-[#FF5722] text-white p-2.5 rounded-lg hover:bg-[#F4511E] transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={18} />
              </button>
            </div>
            <div className="text-[10px] text-gray-400 mt-2 text-center">
              ИИ-помощник может ошибаться. При необходимости вызовите оператора.
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIChat;