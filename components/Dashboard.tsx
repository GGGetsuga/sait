

import React, { useState, useEffect, useRef } from 'react';
import { User, UserRole, Product, ConstructionObject, FinancialRecord, ChatThread, ChatMessage } from '../types';
import { MOCK_PRODUCTS, SALES_DATA, MOCK_OBJECTS, MOCK_FINANCE, MOCK_CHATS } from '../mockData';
import { getFlatCategoryList } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  LayoutDashboard, ShoppingCart, Building, Wallet, FileText, BarChart2, Settings, 
  Plus, Search, Download, Filter, ChevronRight, AlertCircle, Clock, CheckCircle, MapPin,
  MessageSquare, Send, Paperclip, Archive, Lock, ChevronLeft
} from 'lucide-react';

interface DashboardProps {
  user: User;
  onBack: () => void;
}

type TabType = 'dashboard' | 'orders' | 'objects' | 'finance' | 'documents' | 'analytics' | 'settings' | 'messages';

const Dashboard: React.FC<DashboardProps> = ({ user, onBack }) => {
  const isSupplier = user.role === UserRole.SUPPLIER;
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  
  // Buyer Data (Mock)
  const [objects, setObjects] = useState<ConstructionObject[]>(MOCK_OBJECTS);
  const [financials, setFinancials] = useState<FinancialRecord[]>(MOCK_FINANCE);
  
  // Chat State
  const [chats, setChats] = useState<ChatThread[]>(MOCK_CHATS);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Supplier Form State
  const FLAT_CATEGORIES = getFlatCategoryList();
  const [supplierProducts, setSupplierProducts] = useState<Product[]>(isSupplier ? MOCK_PRODUCTS.slice(0, 2) : []);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);

  // Auto-scroll chat
  useEffect(() => {
    if (activeTab === 'messages' && selectedChatId) {
       messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedChatId, chats, activeTab]);

  // Helper components
  const StatusBadge = ({ status }: { status: string }) => {
    const colors: Record<string, string> = {
      'paid': 'bg-green-100 text-green-800',
      'pending': 'bg-yellow-100 text-yellow-800',
      'overdue': 'bg-red-100 text-red-800',
      'active': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800',
      'planned': 'bg-gray-100 text-gray-800',
    };
    const labels: Record<string, string> = {
      'paid': 'Оплачено', 'pending': 'Ожидает', 'overdue': 'Просрочено',
      'active': 'Активен', 'completed': 'Завершен', 'planned': 'В планах'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {labels[status] || status}
      </span>
    );
  };

  const SidebarItem = ({ id, icon: Icon, label, badge }: { id: TabType, icon: any, label: string, badge?: number }) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
        activeTab === id 
          ? 'bg-blue-50 text-[#1565C0]' 
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      <div className="flex items-center space-x-3">
        <Icon size={20} />
        <span>{label}</span>
      </div>
      {badge ? (
        <span className="bg-[#FF5722] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{badge}</span>
      ) : null}
    </button>
  );

  // --- CHAT LOGIC ---
  const handleSendMessage = () => {
    if (!chatInput.trim() || !selectedChatId) return;
    
    setChats(prevChats => prevChats.map(chat => {
      if (chat.id === selectedChatId) {
        const newMessage: ChatMessage = {
          id: `new_${Date.now()}`,
          senderId: 'u1', // Current User
          senderName: 'Вы',
          text: chatInput,
          timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
          isRead: true
        };
        return {
          ...chat,
          messages: [...chat.messages, newMessage],
          lastMessage: chatInput,
          lastMessageDate: 'Сейчас'
        };
      }
      return chat;
    }));
    setChatInput('');
  };

  // --- VIEWS ---

  const renderMainDashboard = () => (
    <div className="space-y-6 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#1565C0] to-[#1976D2] rounded-xl p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold mb-2">Здравствуйте, {user.companyName}!</h2>
        <p className="opacity-90 text-sm">БИН: {user.bin || '987654321098'} • {user.role === UserRole.BUYER ? 'Заказчик' : 'Поставщик'}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium backdrop-blur-sm transition">
            + Новый заказ
          </button>
          <button className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium backdrop-blur-sm transition">
            Запросить КП
          </button>
          <button className="bg-white text-[#1565C0] px-4 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-blue-50 transition">
            Пополнить баланс
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-gray-500 text-sm font-medium">Активные заказы</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">7</h3>
            </div>
            <div className="p-2 bg-blue-50 text-[#1565C0] rounded-lg">
              <ShoppingCart size={20} />
            </div>
          </div>
          <p className="text-xs text-green-600 font-medium flex items-center">
            <Plus size={12} className="mr-1"/> 2 новых за сегодня
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-gray-500 text-sm font-medium">Сумма в работе</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">42.1M ₸</h3>
            </div>
            <div className="p-2 bg-orange-50 text-[#FF5722] rounded-lg">
              <Wallet size={20} />
            </div>
          </div>
          <p className="text-xs text-gray-400">Текущий месяц</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-gray-500 text-sm font-medium">Экономия</p>
              <h3 className="text-3xl font-bold text-green-600 mt-1">+1.2M ₸</h3>
            </div>
            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
              <BarChart2 size={20} />
            </div>
          </div>
          <p className="text-xs text-gray-400">Сравнение с рынком</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Динамика закупок</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SALES_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#F3F4F6'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                />
                <Bar dataKey="sales" fill="#1565C0" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Последние действия</h3>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                <div className={`mt-1 w-2 h-2 rounded-full ${i===1 ? 'bg-orange-500' : 'bg-blue-500'}`}></div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Заказ #{202500 + i} обновлен</p>
                  <p className="text-xs text-gray-500">Статус: {i===1 ? 'Ожидает оплаты' : 'В пути'}</p>
                  <p className="text-[10px] text-gray-400 mt-1 flex items-center"><Clock size={10} className="mr-1"/> 2 ч. назад</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-2 text-sm text-[#1565C0] font-medium hover:bg-blue-50 rounded-lg transition">
            Все уведомления
          </button>
        </div>
      </div>
    </div>
  );

  const renderObjects = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Объекты строительства</h2>
          <p className="text-gray-500 text-sm">Управление стройплощадками и привязка заказов</p>
        </div>
        <button className="bg-[#1565C0] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-blue-700">
          <Plus size={18} /> Добавить объект
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {objects.map(obj => (
          <div key={obj.id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition p-5">
             <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-blue-50 text-[#1565C0] rounded-lg">
                  <Building size={24} />
                </div>
                <StatusBadge status={obj.status} />
             </div>
             <h3 className="font-bold text-lg text-gray-900 mb-1">{obj.name}</h3>
             <p className="text-sm text-gray-500 flex items-center mb-4">
               <MapPin size={14} className="mr-1" /> {obj.address}
             </p>
             
             <div className="space-y-3 mb-4">
               <div>
                 <div className="flex justify-between text-xs mb-1">
                   <span className="text-gray-500">Бюджет</span>
                   <span className="font-medium">{obj.budget.toLocaleString()} ₸</span>
                 </div>
                 <div className="w-full bg-gray-100 rounded-full h-1.5">
                   <div 
                     className="bg-[#1565C0] h-1.5 rounded-full" 
                     style={{width: `${(obj.spent / obj.budget) * 100}%`}}
                   ></div>
                 </div>
                 <div className="flex justify-between text-xs mt-1">
                   <span className="text-gray-400">Освоено: {Math.round((obj.spent / obj.budget) * 100)}%</span>
                   <span className="text-gray-900 font-medium">{obj.spent.toLocaleString()} ₸</span>
                 </div>
               </div>
             </div>
             
             <div className="pt-4 border-t border-gray-100 flex gap-2">
                <button className="flex-1 py-2 text-sm text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 font-medium">
                   Заказы
                </button>
                <button className="flex-1 py-2 text-sm text-[#1565C0] bg-blue-50 rounded-lg hover:bg-blue-100 font-medium">
                   Настройки
                </button>
             </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderFinance = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Финансы и Документы</h2>
          <p className="text-gray-500 text-sm">Счета на оплату, акты сверок и история транзакций</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-50">
            <Download size={18} /> Акт сверки
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex gap-4">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
             <input type="text" placeholder="Поиск по номеру счета, сумме..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1565C0]" />
           </div>
           <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 text-gray-600">
             <Filter size={18} />
           </button>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3">Дата</th>
              <th className="px-6 py-3">Описание</th>
              <th className="px-6 py-3">Тип</th>
              <th className="px-6 py-3">Сумма</th>
              <th className="px-6 py-3">Статус</th>
              <th className="px-6 py-3">Действия</th>
            </tr>
          </thead>
          <tbody>
            {financials.map(record => (
              <tr key={record.id} className="bg-white border-b hover:bg-gray-50 transition">
                <td className="px-6 py-4 font-medium text-gray-900">{record.date}</td>
                <td className="px-6 py-4 text-gray-600">{record.description}</td>
                <td className="px-6 py-4">
                  {record.type === 'invoice' && <span className="flex items-center gap-1"><FileText size={14}/> Счет</span>}
                  {record.type === 'payment' && <span className="flex items-center gap-1"><Wallet size={14}/> Оплата</span>}
                </td>
                <td className={`px-6 py-4 font-bold ${record.type === 'payment' ? 'text-green-600' : 'text-gray-900'}`}>
                   {record.type === 'payment' ? '+' : '-'}{record.amount.toLocaleString()} ₸
                </td>
                <td className="px-6 py-4"><StatusBadge status={record.status} /></td>
                <td className="px-6 py-4">
                  <button className="text-[#1565C0] hover:underline font-medium">Скачать PDF</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderMessages = () => {
    const activeChat = chats.find(c => c.id === selectedChatId);

    return (
      <div className="h-[calc(100vh-140px)] flex bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-fadeIn">
        {/* Chat List */}
        <div className={`w-full md:w-80 border-r border-gray-200 flex flex-col ${selectedChatId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-gray-100">
             <h3 className="font-bold text-gray-900 mb-3">Сообщения</h3>
             <div className="relative">
               <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
               <input type="text" placeholder="Поиск диалога..." className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#1565C0]" />
             </div>
          </div>
          <div className="flex-1 overflow-y-auto">
             {chats.map(chat => (
               <div 
                 key={chat.id} 
                 onClick={() => setSelectedChatId(chat.id)}
                 className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition ${selectedChatId === chat.id ? 'bg-blue-50 border-blue-100' : ''}`}
               >
                 <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-gray-900 text-sm">{chat.counterpartyName}</h4>
                    <span className="text-[10px] text-gray-400">{chat.lastMessageDate}</span>
                 </div>
                 <p className="text-xs text-[#1565C0] font-medium mb-1">Заказ: {chat.orderId}</p>
                 <p className="text-xs text-gray-500 truncate">{chat.lastMessage}</p>
                 <div className="flex justify-between items-center mt-2">
                    {chat.status === 'archived' ? (
                       <span className="text-[10px] flex items-center gap-1 text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full"><Archive size={10}/> Архив</span>
                    ) : (
                       chat.unreadCount > 0 && <span className="text-[10px] bg-[#FF5722] text-white px-1.5 rounded-full font-bold">{chat.unreadCount}</span>
                    )}
                 </div>
               </div>
             ))}
          </div>
        </div>

        {/* Chat Area */}
        {activeChat ? (
          <div className={`flex-1 flex flex-col ${!selectedChatId ? 'hidden md:flex' : 'flex'}`}>
             {/* Chat Header */}
             <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white z-10">
                <div className="flex items-center gap-3">
                   <button onClick={() => setSelectedChatId(null)} className="md:hidden text-gray-500 hover:text-gray-900"><ChevronLeft size={20}/></button>
                   <div>
                      <h3 className="font-bold text-gray-900">{activeChat.counterpartyName}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-2">
                        Заказ: <span className="font-medium text-[#1565C0]">{activeChat.orderId}</span>
                        {activeChat.status === 'archived' && <span className="bg-gray-100 text-gray-500 px-2 rounded-full text-[10px] border border-gray-200">Сделка закрыта</span>}
                      </p>
                   </div>
                </div>
                {activeChat.status === 'archived' && (
                  <div className="text-xs text-gray-400 flex items-center gap-1" title="Архив хранится 3 года">
                     <Archive size={14} /> В архиве
                  </div>
                )}
             </div>

             {/* Messages */}
             <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-4">
                {activeChat.status === 'archived' && (
                  <div className="flex justify-center my-4">
                     <div className="bg-yellow-50 text-yellow-800 text-xs px-4 py-2 rounded-lg border border-yellow-200 text-center max-w-md">
                        <p className="font-bold mb-1 flex items-center justify-center gap-1"><Lock size={12}/> Чат в архиве</p>
                        <p>Сделка закрыта. История переписки хранится в течение 3 лет с момента закрытия.</p>
                     </div>
                  </div>
                )}
                
                {activeChat.messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.senderId === 'u1' ? 'justify-end' : 'justify-start'}`}>
                     <div className={`max-w-[75%] rounded-2xl p-3 text-sm ${
                        msg.senderId === 'u1' 
                          ? 'bg-[#1565C0] text-white rounded-br-none shadow-sm' 
                          : 'bg-white text-gray-800 rounded-bl-none border border-gray-200 shadow-sm'
                     }`}>
                        <p>{msg.text}</p>
                        <div className={`text-[10px] mt-1 text-right ${msg.senderId === 'u1' ? 'text-blue-200' : 'text-gray-400'}`}>
                           {msg.timestamp}
                        </div>
                     </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
             </div>

             {/* Input Area */}
             <div className="p-4 bg-white border-t border-gray-200">
               {activeChat.status === 'active' ? (
                 <div className="flex gap-2 items-end">
                    <button className="text-gray-400 hover:text-[#1565C0] p-2 hover:bg-gray-50 rounded-lg transition">
                       <Paperclip size={20} />
                    </button>
                    <div className="flex-1 relative">
                       <textarea 
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSendMessage();
                            }
                          }}
                          placeholder="Напишите сообщение..."
                          className="w-full border border-gray-300 rounded-lg pl-3 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1565C0] resize-none"
                          rows={1}
                          style={{minHeight: '42px', maxHeight: '100px'}}
                       />
                    </div>
                    <button 
                       onClick={handleSendMessage}
                       disabled={!chatInput.trim()}
                       className="bg-[#1565C0] text-white p-2.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                       <Send size={18} />
                    </button>
                 </div>
               ) : (
                  <div className="text-center text-gray-400 text-sm py-2 bg-gray-50 rounded-lg border border-gray-200">
                     Отправка сообщений недоступна (Заказ в архиве)
                  </div>
               )}
             </div>
          </div>
        ) : (
           <div className="hidden md:flex flex-1 items-center justify-center flex-col text-gray-400 bg-gray-50">
              <MessageSquare size={48} className="mb-4 opacity-20" />
              <p>Выберите диалог слева</p>
           </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 font-sans">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-white border-r border-gray-200 flex-shrink-0 min-h-screen hidden md:block">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-[#1565C0] rounded-lg flex items-center justify-center text-white font-bold text-lg">
                {user.companyName.charAt(0)}
             </div>
             <div className="overflow-hidden">
                <h3 className="font-bold text-gray-900 truncate">{user.companyName}</h3>
                <p className="text-xs text-gray-500 truncate">Кабинет {isSupplier ? 'Поставщика' : 'Покупателя'}</p>
             </div>
          </div>
        </div>

        <nav className="p-4 space-y-1">
          <SidebarItem id="dashboard" icon={LayoutDashboard} label="Главная" />
          <SidebarItem id="orders" icon={ShoppingCart} label="Заказы" />
          {!isSupplier && <SidebarItem id="objects" icon={Building} label="Объекты" />}
          <SidebarItem id="finance" icon={Wallet} label="Финансы" />
          <SidebarItem id="messages" icon={MessageSquare} label="Сообщения" badge={2} />
          <SidebarItem id="documents" icon={FileText} label="Документы" />
          <SidebarItem id="analytics" icon={BarChart2} label="Аналитика" />
          <div className="pt-4 mt-4 border-t border-gray-100">
             <SidebarItem id="settings" icon={Settings} label="Настройки" />
          </div>
        </nav>
        
        <div className="p-4 mt-auto">
           <button 
             onClick={onBack}
             className="w-full py-2 text-xs text-center text-gray-500 hover:text-red-500 border border-transparent hover:border-red-100 rounded transition"
           >
             Выйти из кабинета
           </button>
        </div>
      </div>

      {/* Mobile Header for Dashboard (visible only on mobile) */}
      <div className="md:hidden bg-white border-b p-4 flex justify-between items-center sticky top-0 z-20">
         <span className="font-bold">Меню кабинета</span>
         <select 
           className="border rounded p-1" 
           value={activeTab} 
           onChange={(e) => setActiveTab(e.target.value as TabType)}
         >
            <option value="dashboard">Главная</option>
            <option value="messages">Сообщения</option>
            <option value="orders">Заказы</option>
            <option value="objects">Объекты</option>
            <option value="finance">Финансы</option>
         </select>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto">
        {activeTab === 'dashboard' && renderMainDashboard()}
        {activeTab === 'objects' && !isSupplier && renderObjects()}
        {activeTab === 'finance' && renderFinance()}
        {activeTab === 'messages' && renderMessages()}
        
        {/* Placeholders for other tabs */}
        {(activeTab === 'orders' || activeTab === 'documents' || activeTab === 'analytics' || activeTab === 'settings') && (
           <div className="flex flex-col items-center justify-center h-96 text-gray-400">
              <Settings size={48} className="mb-4 opacity-20" />
              <p>Раздел "{activeTab}" находится в разработке</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;