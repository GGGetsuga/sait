import React, { useState, useEffect } from 'react';
import { BuyerRegistrationForm } from '../types';
import { KAZAKHSTAN_CITIES } from '../constants';
import { 
  User, Building, FileText, Upload, 
  CheckCircle, ArrowLeft, Phone, Eye,
  RefreshCw, AlertCircle, Lock, ShoppingCart
} from 'lucide-react';

interface BuyerRegistrationProps {
  onComplete: (data: BuyerRegistrationForm) => void;
  onBack: () => void;
}

const BuyerRegistration: React.FC<BuyerRegistrationProps> = ({ onComplete, onBack }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<BuyerRegistrationForm>({
    phone: '',
    email: '',
    password: '',
    companyName: '',
    bin: '',
    address: '',
    directorName: '',
    iban: '',
    bankName: '',
    mainRegion: '',
    docRegistration: null,
  });

  // Password specific state
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  // WhatsApp Verification State
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');

  const validatePassword = (pass: string) => {
    const errors = [];
    if (pass.length < 8) errors.push("Минимум 8 символов");
    if (!/[A-Z]/.test(pass)) errors.push("Заглавная латинская буква");
    if (!/[a-z]/.test(pass)) errors.push("Строчная латинская буква");
    if (!/[0-9]/.test(pass)) errors.push("Цифра");
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pass)) errors.push("Спецсимвол (!@#$...)");
    
    setPasswordErrors(errors);
    return errors.length === 0;
  };

  useEffect(() => {
    if (formData.password) {
      validatePassword(formData.password);
    } else {
      setPasswordErrors([]);
    }
    
    if (confirmPassword && formData.password !== confirmPassword) {
      setPasswordsMatch(false);
    } else {
      setPasswordsMatch(true);
    }
  }, [formData.password, confirmPassword]);

  const generateStrongPassword = () => {
    const length = 12;
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const special = "!@#$%^&*()_+";
    const allChars = upper + lower + numbers + special;

    let newPassword = "";
    newPassword += upper[Math.floor(Math.random() * upper.length)];
    newPassword += lower[Math.floor(Math.random() * lower.length)];
    newPassword += numbers[Math.floor(Math.random() * numbers.length)];
    newPassword += special[Math.floor(Math.random() * special.length)];

    for (let i = 4; i < length; i++) {
      newPassword += allChars[Math.floor(Math.random() * allChars.length)];
    }

    newPassword = newPassword.split('').sort(() => 0.5 - Math.random()).join('');

    setFormData(prev => ({ ...prev, password: newPassword }));
    setConfirmPassword(newPassword);
    setShowPassword(true);
  };

  const handleChange = (field: keyof BuyerRegistrationForm, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === 'phone') {
      setIsPhoneVerified(false);
      setShowVerificationInput(false);
      setVerificationCode('');
    }
  };

  const handleFileChange = (field: keyof BuyerRegistrationForm, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, [field]: e.target.files![0] }));
    }
  };

  const handleSendCode = () => {
    // В тестовом режиме разрешаем пустой номер
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedCode(code);
    setShowVerificationInput(true);
    alert(`[Демо] Ваш код подтверждения для WhatsApp: ${code}`);
  };

  const handleVerifyCode = () => {
    if (verificationCode === generatedCode) {
      setIsPhoneVerified(true);
      setShowVerificationInput(false);
    } else {
      alert("Неверный код. Попробуйте еще раз.");
    }
  };

  const handleNext = () => {
    if (step === 1) {
      // VALIDATION DISABLED FOR TESTING MODE
      /*
      if (!isPhoneVerified) {
        alert("Необходимо подтвердить номер телефона через WhatsApp.");
        return;
      }
      if (passwordErrors.length > 0 || !formData.password) {
        alert("Пароль не соответствует требованиям безопасности.");
        return;
      }
      if (formData.password !== confirmPassword) {
        alert("Пароли не совпадают.");
        return;
      }
      if (!formData.email) {
        alert("Введите Email.");
        return;
      }
      */
    }

    window.scrollTo(0, 0);
    setStep(prev => prev + 1);
  };

  const handlePrev = () => {
    window.scrollTo(0, 0);
    setStep(prev => prev - 1);
  };

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onComplete(formData);
    }, 2000);
  };

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 -z-10"></div>
        {[1, 2, 3].map((s) => (
          <div 
            key={s}
            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 bg-white
              ${step >= s ? 'border-blue-600 text-blue-600' : 'border-gray-300 text-gray-400'}
              ${step === s ? 'ring-4 ring-blue-100' : ''}
            `}
          >
            {step > s ? <CheckCircle size={20} /> : s}
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-2 text-xs text-gray-500 font-medium">
        <span>Аккаунт</span>
        <span className="text-center">Реквизиты</span>
        <span className="text-right">Документы</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition"
        >
          <ArrowLeft size={18} className="mr-2" />
          Вернуться ко входу
        </button>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-[#1565C0] px-8 py-6 text-white flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold">Регистрация Заказчика</h2>
              <p className="text-blue-100 mt-2">Зарегистрируйтесь как юр. лицо для оптовых закупок.</p>
              <p className="text-yellow-300 text-xs font-bold mt-1 uppercase tracking-wide">Тестовый режим: Валидация отключена</p>
            </div>
            <div className="hidden md:block bg-white p-3 rounded-lg bg-opacity-20">
               <ShoppingCart size={32} />
            </div>
          </div>

          <div className="p-8">
            {renderStepIndicator()}

            {/* Step 1: Account Info */}
            {step === 1 && (
              <div className="space-y-6 animate-fadeIn">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <User size={20} className="text-blue-600"/> Данные для входа
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Phone & Verification Section */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Номер телефона (WhatsApp)</label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input 
                          type="tel" 
                          value={formData.phone}
                          onChange={(e) => handleChange('phone', e.target.value)}
                          placeholder="+7 (777) 000-00-00"
                          disabled={isPhoneVerified}
                          className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${isPhoneVerified ? 'bg-gray-100 text-gray-500 border-gray-200' : 'border-gray-300'}`}
                        />
                        <Phone className="absolute left-3 top-3.5 text-gray-400" size={18} />
                      </div>
                      {!isPhoneVerified && !showVerificationInput && (
                         <button
                           onClick={handleSendCode}
                           className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 whitespace-nowrap"
                         >
                           Отправить код
                         </button>
                      )}
                    </div>
                    
                    {isPhoneVerified && (
                      <div className="mt-2 flex items-center gap-2 text-green-600 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                        <CheckCircle size={18} />
                        <span className="text-sm font-medium">Номер успешно подтвержден</span>
                      </div>
                    )}

                    {showVerificationInput && !isPhoneVerified && (
                      <div className="mt-3 bg-gray-50 p-4 rounded-lg border border-gray-200 animate-fadeIn">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Код подтверждения (WhatsApp)</label>
                        <div className="flex gap-2">
                          <input 
                            type="text"
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value)}
                            placeholder="1234"
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-lg tracking-widest text-center focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                          />
                          <button 
                            onClick={handleVerifyCode}
                            className="bg-green-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
                          >
                            Подтвердить
                          </button>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-gray-500">Код отправлен на ваш номер</span>
                          <button onClick={handleSendCode} className="text-xs text-blue-600 hover:underline">
                            Отправить снова
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="zakup@company.kz"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2 space-y-4 border-t border-gray-100 pt-4">
                    <div className="flex justify-between items-center">
                      <label className="block text-sm font-medium text-gray-700">Пароль</label>
                      <button 
                        onClick={generateStrongPassword}
                        className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
                      >
                        <RefreshCw size={14} /> Сгенерировать пароль
                      </button>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <Lock size={18} />
                      </div>
                      <input 
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) => handleChange('password', e.target.value)}
                        placeholder="Введите пароль"
                        className={`w-full pl-10 pr-10 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${passwordErrors.length > 0 && formData.password ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <Eye size={18} />
                      </button>
                    </div>

                    <div className="relative">
                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <Lock size={18} />
                      </div>
                      <input 
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Повторите пароль"
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${!passwordsMatch ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300'}`}
                      />
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-xs font-semibold text-gray-600 mb-2">Требования:</p>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                        <li className={`flex items-center gap-2 ${formData.password.length >= 8 ? 'text-green-600' : 'text-gray-500'}`}>
                           {formData.password.length >= 8 ? <CheckCircle size={14}/> : <div className="w-3.5 h-3.5 rounded-full border border-gray-400"></div>}
                           Минимум 8 символов
                        </li>
                        <li className={`flex items-center gap-2 ${/[A-Z]/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}`}>
                           {/[A-Z]/.test(formData.password) ? <CheckCircle size={14}/> : <div className="w-3.5 h-3.5 rounded-full border border-gray-400"></div>}
                           Заглавная буква
                        </li>
                        <li className={`flex items-center gap-2 ${/[0-9]/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}`}>
                           {/[0-9]/.test(formData.password) ? <CheckCircle size={14}/> : <div className="w-3.5 h-3.5 rounded-full border border-gray-400"></div>}
                           Цифра
                        </li>
                         <li className={`flex items-center gap-2 ${/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}`}>
                           {/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password) ? <CheckCircle size={14}/> : <div className="w-3.5 h-3.5 rounded-full border border-gray-400"></div>}
                           Спецсимвол
                        </li>
                      </ul>
                      {!passwordsMatch && confirmPassword && (
                        <div className="mt-3 text-red-600 text-xs flex items-center gap-1 font-medium">
                          <AlertCircle size={14} /> Пароли не совпадают
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3 text-sm text-blue-800">
                  <Eye size={20} className="flex-shrink-0 mt-0.5" />
                  <p>
                    Нужна помощь с заполнением? <button className="underline font-bold hover:text-blue-900">Вызвать оператора</button>
                  </p>
                </div>
              </div>
            )}
            
            {/* Step 2: Legal Info */}
            {step === 2 && (
              <div className="space-y-6 animate-fadeIn">
                 <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Building size={20} className="text-blue-600"/> Реквизиты компании
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Название компании</label>
                    <input type="text" value={formData.companyName} onChange={(e) => handleChange('companyName', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="ТОО 'Строй Заказчик'"/>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">БИН / ИИН</label>
                    <input type="text" value={formData.bin} onChange={(e) => handleChange('bin', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="123456789012"/>
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Юридический адрес</label>
                    <input type="text" value={formData.address} onChange={(e) => handleChange('address', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg"/>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ФИО Директора</label>
                    <input type="text" value={formData.directorName} onChange={(e) => handleChange('directorName', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg"/>
                  </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">IBAN</label>
                      <input type="text" value={formData.iban} onChange={(e) => handleChange('iban', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg"/>
                    </div>
                     <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Банк</label>
                      <input type="text" value={formData.bankName} onChange={(e) => handleChange('bankName', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg"/>
                    </div>
                   </div>
                   
                   <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Основной регион закупок</label>
                      <select 
                        value={formData.mainRegion} 
                        onChange={(e) => handleChange('mainRegion', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white"
                      >
                         <option value="">Выберите регион</option>
                         {KAZAKHSTAN_CITIES.map(city => (
                            <option key={city} value={city}>{city}</option>
                         ))}
                      </select>
                   </div>
                </div>
              </div>
            )}

            {/* Step 3: Documents */}
            {step === 3 && (
              <div className="space-y-6 animate-fadeIn">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText size={20} className="text-blue-600"/> Документы
                </h3>
                <div className="space-y-4">
                  <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <div className="bg-white p-2 rounded shadow-sm">
                             <FileText size={24} className="text-blue-500"/>
                           </div>
                           <div>
                             <p className="font-medium text-gray-900">Свидетельство о регистрации</p>
                             <p className="text-xs text-gray-500">
                                {formData.docRegistration 
                                  ? formData.docRegistration.name 
                                  : 'Файл не выбран (PDF, JPG)'}
                             </p>
                           </div>
                        </div>
                        <label className="cursor-pointer bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-2">
                          <Upload size={16} />
                          {formData.docRegistration ? 'Изменить' : 'Загрузить'}
                          <input 
                            type="file" 
                            className="hidden"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => handleFileChange('docRegistration', e)}
                          />
                        </label>
                      </div>
                    </div>
                </div>
                <p className="text-sm text-gray-500 mt-4">
                   * Загрузка свидетельства необходима для подтверждения статуса юридического лица и доступа к оптовым ценам.
                </p>
              </div>
            )}

            <div className="mt-8 flex justify-between pt-6 border-t border-gray-100">
               {step > 1 ? (
                 <button onClick={handlePrev} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50">Назад</button>
               ) : (
                 <div></div>
               )}
               
               {step < 3 ? (
                 <button onClick={handleNext} className="px-8 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition">Далее</button>
               ) : (
                 <button onClick={handleSubmit} disabled={loading} className="px-8 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 shadow-lg shadow-green-200 transition flex items-center gap-2">
                   {loading ? 'Обработка...' : 'Зарегистрироваться'}
                 </button>
               )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyerRegistration;