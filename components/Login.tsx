import React, { useState } from 'react';
import { UserRole } from '../types';
import { Building, Lock, Mail, ChevronRight, ShoppingCart, Eye, ShieldCheck, ArrowLeft, AlertCircle } from './Icons';

interface LoginProps {
  onLogin: (role: UserRole) => void;
  onRegister: (role: UserRole) => void;
  onBack: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onRegister, onBack }) => {
  const [role, setRole] = useState<UserRole>(UserRole.BUYER);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showRegistrationChoice, setShowRegistrationChoice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate network request
    setTimeout(() => {
      onLogin(role);
      setIsLoading(false);
    }, 1000);
  };

  if (showRegistrationChoice) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md">
           <button 
            onClick={() => setShowRegistrationChoice(false)}
            className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition text-sm font-medium"
          >
            <ArrowLeft size={18} className="mr-2" />
            Назад ко входу
          </button>
          
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Регистрация</h2>
            <p className="text-gray-500">Выберите тип аккаунта</p>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            <button 
              onClick={() => onRegister(UserRole.BUYER)}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition text-left group"
            >
              <div className="flex items-center gap-4 mb-2">
                 <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition">
                   <ShoppingCart size={24} />
                 </div>
                 <h3 className="text-lg font-bold text-gray-900">Я Заказчик</h3>
              </div>
              <p className="text-sm text-gray-500">Для строительных компаний и юр. лиц, закупающих материалы.</p>
            </button>
            
            <button 
              onClick={() => onRegister(UserRole.SUPPLIER)}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition text-left group"
            >
              <div className="flex items-center gap-4 mb-2">
                 <div className="p-3 bg-orange-50 text-orange-600 rounded-lg group-hover:bg-orange-600 group-hover:text-white transition">
                   <Building size={24} />
                 </div>
                 <h3 className="text-lg font-bold text-gray-900">Я Поставщик</h3>
              </div>
              <p className="text-sm text-gray-500">Для производителей и дилеров, желающих продавать на площадке.</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-gray-50 px-4 py-12">
      
      <div className="w-full max-w-md mb-6">
        <button 
          onClick={onBack}
          className="flex items-center text-gray-500 hover:text-blue-600 transition text-sm font-medium"
        >
          <ArrowLeft size={18} className="mr-2" />
          Вернуться на главную
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
        {/* Header with Role Tabs */}
        <div className="flex border-b border-gray-100">
          <button
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition relative ${
              role === UserRole.BUYER ? 'text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'
            }`}
            onClick={() => setRole(UserRole.BUYER)}
            type="button"
          >
            <ShoppingCart size={18} />
            Заказчик
            {role === UserRole.BUYER && (
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>
            )}
          </button>
          <button
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition relative ${
              role === UserRole.SUPPLIER ? 'text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'
            }`}
            onClick={() => setRole(UserRole.SUPPLIER)}
            type="button"
          >
            <Building size={18} />
            Поставщик
            {role === UserRole.SUPPLIER && (
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>
            )}
          </button>
        </div>

        <div className="p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {role === UserRole.BUYER ? 'Вход для заказчика' : 'Кабинет поставщика'}
            </h2>
            <p className="text-gray-500 text-sm">
              Введите свои данные для доступа к {role === UserRole.BUYER ? 'закупкам' : 'управлению товарами'}
            </p>
          </div>

          {/* Test Mode Warning */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6 flex items-start gap-2">
            <AlertCircle size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-yellow-700">
              <span className="font-bold">Тестовый режим:</span> Валидация отключена. Вы можете нажать "Войти" с пустыми полями.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email или телефон</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail size={18} />
                </div>
                <input
                  type="text"
                  // required removed for testing
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  // required removed for testing
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <Eye size={18} />
                </button>
              </div>
              <div className="flex justify-end mt-1">
                <a href="#" className="text-xs font-medium text-blue-600 hover:text-blue-500">Забыли пароль?</a>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition ${
                isLoading ? 'opacity-75 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? 'Вход...' : 'Войти'}
              {!isLoading && <ChevronRight size={16} className="ml-2" />}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Или</span>
              </div>
            </div>

            <button className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
              <span className="text-green-500 text-lg">📱</span> Войти через WhatsApp
            </button>
          </div>

          {/* Moderator Access Button */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <button
              onClick={() => onLogin(UserRole.MODERATOR)}
              className="w-full flex items-center justify-center gap-2 py-2 text-sm text-gray-500 hover:text-blue-800 transition"
            >
              <ShieldCheck size={16} /> Войти как Модератор (Тест)
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Нет аккаунта?{' '}
              <button
                onClick={() => setShowRegistrationChoice(true)}
                className="font-bold text-blue-600 hover:text-blue-500 transition"
              >
                Зарегистрироваться
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;