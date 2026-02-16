
import React, { useState, useEffect } from 'react';
import { OrderItem, PaymentMethod, DeliveryService, DeliveryTerm } from '../types';
import { Truck, ShieldCheck, FileText, CheckSquare, Briefcase, MapPin, Clock, AlertCircle } from 'lucide-react';

interface CheckoutProps {
  cart: OrderItem[];
  onPlaceOrder: () => void;
  onBack: () => void;
}

const Checkout: React.FC<CheckoutProps> = ({ cart, onPlaceOrder, onBack }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Delivery State
  const [deliveryType, setDeliveryType] = useState<'self' | 'supplier' | 'transport'>('supplier');
  const [deliveryTerm, setDeliveryTerm] = useState<DeliveryTerm>(DeliveryTerm.ALL_AT_ONCE);
  const [unloadingType, setUnloadingType] = useState<DeliveryService>(DeliveryService.NONE);
  const [isInstallationNeeded, setIsInstallationNeeded] = useState(false);
  
  // Payment & Contract State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.ESCROW);
  const [contractSigned, setContractSigned] = useState(false);

  // Cost Calculations
  const totalAmount = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const serviceFee = paymentMethod === PaymentMethod.ESCROW ? totalAmount * 0.02 : 0; // 2% for Guarantor
  
  let deliveryEstimate = deliveryType === 'self' ? 0 : 25000;
  if (unloadingType === DeliveryService.MANIPULATOR) deliveryEstimate += 15000;
  if (unloadingType === DeliveryService.LOADERS) deliveryEstimate += 10000;
  if (unloadingType === DeliveryService.FLOOR_LIFT) deliveryEstimate += 15000;
  
  const finalTotal = totalAmount + serviceFee + deliveryEstimate;

  const handlePlaceOrder = () => {
    setLoading(true);
    // Simulate API call for contract generation and payment processing
    setTimeout(() => {
      setLoading(false);
      onPlaceOrder();
    }, 2000);
  };

  const getUnloadingLabel = (type: DeliveryService) => {
    switch (type) {
      case DeliveryService.MANIPULATOR: return 'Манипулятор (+15 000 ₸)';
      case DeliveryService.LOADERS: return 'Бригада грузчиков (+10 000 ₸)';
      case DeliveryService.FLOOR_LIFT: return 'Подъем на этаж (+15 000 ₸)';
      default: return 'Без выгрузки (Клиент разгружает сам)';
    }
  };

  if (cart.length === 0) {
    return <div className="p-8 text-center text-gray-500">Корзина пуста</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      {/* Stepper */}
      <div className="flex justify-between items-center mb-8 relative">
        <div className="absolute top-1/2 w-full h-1 bg-gray-200 -z-10"></div>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>1</div>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>2</div>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>3</div>
      </div>

      {step === 1 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold mb-4">1. Состав заказа</h2>
          
          {/* Partial Stock Warning */}
          {cart.some(item => item.product.inStock < item.quantity) && (
            <div className="mb-4 bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-start gap-2 text-sm text-orange-800">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <div>
                <strong>Частичное наличие:</strong> Некоторые товары отсутствуют на складе в полном объеме. 
                В разделе доставки вы сможете выбрать вариант поставки частями.
              </div>
            </div>
          )}

          <div className="space-y-4 mb-6">
            {cart.map((item, idx) => {
              const stockDeficit = Math.max(0, item.quantity - item.product.inStock);
              const availableNow = Math.min(item.quantity, item.product.inStock);

              return (
                <div key={idx} className="flex flex-col sm:flex-row justify-between sm:items-center border-b pb-4 gap-4">
                  <div className="flex items-center space-x-4">
                    <img src={item.product.image} alt={item.product.name} className="w-16 h-16 object-cover rounded bg-gray-100" />
                    <div>
                      <h3 className="font-medium text-gray-900">{item.product.name}</h3>
                      <p className="text-sm text-gray-500">{item.product.supplierName}</p>
                      
                      {stockDeficit > 0 ? (
                        <div className="flex flex-col mt-1 text-xs">
                           <span className="text-green-600 font-medium">В наличии: {availableNow} {item.product.unit}</span>
                           <span className="text-orange-600 font-medium">Под заказ: {stockDeficit} {item.product.unit} ({item.product.onOrderAvailable} доступно)</span>
                        </div>
                      ) : (
                         <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded inline-block mt-1">
                           В наличии
                         </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold whitespace-nowrap">{item.product.price * item.quantity} ₸</p>
                    <p className="text-sm text-gray-500">{item.quantity} {item.product.unit}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between font-bold text-lg mb-6">
            <span>Итого товары:</span>
            <span>{totalAmount.toLocaleString()} ₸</span>
          </div>
          <button 
            onClick={() => setStep(2)}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Перейти к доставке
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold mb-6">2. Доставка и Логистика</h2>
          
          <div className="space-y-8">
            {/* Delivery Method */}
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2 text-gray-900"><Truck size={18} /> Вид транспорта</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button 
                  onClick={() => setDeliveryType('supplier')}
                  className={`p-4 border rounded-lg text-left ${deliveryType === 'supplier' ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-200 hover:border-blue-300'}`}
                >
                  <div className="font-medium">Транспорт поставщика</div>
                  <div className="text-xs text-gray-500 mt-1">Газель / Камаз / Фура</div>
                </button>
                <button 
                  onClick={() => setDeliveryType('transport')}
                  className={`p-4 border rounded-lg text-left ${deliveryType === 'transport' ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-200 hover:border-blue-300'}`}
                >
                  <div className="font-medium">Транспортная компания</div>
                  <div className="text-xs text-gray-500 mt-1">СДЭК, DPD и др.</div>
                </button>
                <button 
                  onClick={() => setDeliveryType('self')}
                  className={`p-4 border rounded-lg text-left ${deliveryType === 'self' ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-200 hover:border-blue-300'}`}
                >
                  <div className="font-medium">Самовывоз</div>
                  <div className="text-xs text-gray-500 mt-1">Со склада поставщика</div>
                </button>
              </div>
            </div>

            {/* Delivery Terms */}
            {deliveryType !== 'self' && (
              <div className="border-t pt-6">
                 <h3 className="font-semibold mb-3 flex items-center gap-2 text-gray-900"><Clock size={18} /> Сроки поставки</h3>
                 <div className="space-y-3">
                    <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <input 
                        type="radio" 
                        name="deliveryTerm" 
                        checked={deliveryTerm === DeliveryTerm.ALL_AT_ONCE}
                        onChange={() => setDeliveryTerm(DeliveryTerm.ALL_AT_ONCE)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <div className="ml-3">
                        <span className="block font-medium">Все сразу</span>
                        <span className="text-xs text-gray-500">Дождаться комплектации всего заказа и привезти одной машиной</span>
                      </div>
                    </label>
                    <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <input 
                        type="radio" 
                        name="deliveryTerm" 
                        checked={deliveryTerm === DeliveryTerm.PARTIAL}
                        onChange={() => setDeliveryTerm(DeliveryTerm.PARTIAL)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <div className="ml-3">
                        <span className="block font-medium">Частями по мере поступления</span>
                        <span className="text-xs text-gray-500">То, что в наличии - завтра, остальное - по мере готовности</span>
                      </div>
                    </label>
                    <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <input 
                        type="radio" 
                        name="deliveryTerm" 
                        checked={deliveryTerm === DeliveryTerm.ON_REQUEST}
                        onChange={() => setDeliveryTerm(DeliveryTerm.ON_REQUEST)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <div className="ml-3">
                        <span className="block font-medium">По заявке (график поставок)</span>
                        <span className="text-xs text-gray-500">Зафиксировать цену и объем, привозить по звонку</span>
                      </div>
                    </label>
                 </div>
              </div>
            )}

            {/* Unloading Options */}
            {deliveryType !== 'self' && (
               <div className="border-t pt-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2 text-gray-900"><Briefcase size={18} /> Выгрузка на объекте</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[DeliveryService.NONE, DeliveryService.MANIPULATOR, DeliveryService.LOADERS, DeliveryService.FLOOR_LIFT].map((type) => (
                    <label key={type} className={`flex items-center p-3 border rounded-lg cursor-pointer ${unloadingType === type ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'}`}>
                       <input 
                        type="radio" 
                        name="unloading" 
                        checked={unloadingType === type}
                        onChange={() => setUnloadingType(type)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="ml-2 text-sm">{getUnloadingLabel(type)}</span>
                    </label>
                  ))}
                </div>
                {unloadingType === DeliveryService.NONE && (
                  <p className="mt-2 text-xs text-red-500">
                    * Внимание: Ожидание разгрузки более 1 часа оплачивается отдельно по тарифу простоя.
                  </p>
                )}
               </div>
            )}

            {/* Installation Service */}
             <div className="border-t pt-6">
                <label className="flex items-start p-4 border border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input 
                    type="checkbox" 
                    checked={isInstallationNeeded}
                    onChange={(e) => setIsInstallationNeeded(e.target.checked)}
                    className="w-5 h-5 text-blue-600 mt-0.5"
                  />
                  <div className="ml-3">
                    <span className="block font-medium text-gray-900">Заказать монтаж / бригаду рабочих</span>
                    <span className="text-sm text-gray-500 block mt-1">Поставщик свяжется для расчета стоимости установки данных материалов.</span>
                  </div>
                </label>
             </div>

            <div className="flex gap-4 pt-4">
              <button onClick={() => setStep(1)} className="w-1/3 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50">Назад</button>
              <button onClick={() => setStep(3)} className="w-2/3 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700">Перейти к оплате</button>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold mb-6">3. Оплата и Договор</h2>
            
            <div className="mb-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><ShieldCheck size={18} /> Безопасная сделка</h3>
              <div className="flex gap-3 mb-4">
                <button 
                  onClick={() => setPaymentMethod(PaymentMethod.ESCROW)}
                  className={`flex-1 p-3 border rounded-lg text-center ${paymentMethod === PaymentMethod.ESCROW ? 'border-green-500 bg-green-50 text-green-800' : 'border-gray-200'}`}
                >
                  <div className="font-bold">Через Гаранта</div>
                  <div className="text-xs">Заморозка средств до приемки</div>
                </button>
                <button 
                  onClick={() => setPaymentMethod(PaymentMethod.DIRECT)}
                  className={`flex-1 p-3 border rounded-lg text-center ${paymentMethod === PaymentMethod.DIRECT ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-gray-200'}`}
                >
                  <div className="font-bold">Напрямую</div>
                  <div className="text-xs">По счету поставщика</div>
                </button>
              </div>
              
              {paymentMethod === PaymentMethod.ESCROW && (
                <div className="bg-green-50 border border-green-200 rounded p-3 text-sm text-green-800 mb-4">
                  <p>🛡️ Платформа выступает гарантом. Деньги будут перечислены поставщику только после вашего подтверждения приемки товара (по QR-коду или Доверенности).</p>
                </div>
              )}
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><FileText size={18} /> Договор поставки</h3>
              <div className="border border-gray-200 rounded bg-gray-50 p-4 text-xs text-gray-500 h-32 overflow-y-auto mb-2">
                <p>ДОГОВОР ПОСТАВКИ № {Math.floor(Math.random() * 10000)}</p>
                <p>г. Астана, {new Date().toLocaleDateString()}</p>
                <p>УСЛОВИЯ ПОСТАВКИ: {deliveryType === 'self' ? 'Самовывоз' : 'Доставка'}</p>
                <p>ВЫГРУЗКА: {unloadingType}</p>
                <p>СРОК: {deliveryTerm}</p>
                <p>...</p>
                <p>(Здесь генерируется полный текст договора с учетом выбранных условий доставки, выгрузки и оплаты)</p>
                <p>...</p>
              </div>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={contractSigned}
                  onChange={(e) => setContractSigned(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-sm">Я ознакомлен с договором и подписываю его с помощью ЭЦП/SMS</span>
              </label>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-fit">
            <h2 className="text-lg font-bold mb-4">Итого к оплате</h2>
            <div className="space-y-2 text-sm text-gray-600 mb-4 border-b pb-4">
              <div className="flex justify-between">
                <span>Товары ({cart.reduce((a,c) => a + c.quantity, 0)} ед.)</span>
                <span>{totalAmount.toLocaleString()} ₸</span>
              </div>
              <div className="flex justify-between">
                <span>Доставка ({deliveryType === 'self' ? 'Самовывоз' : deliveryType})</span>
                <span>{deliveryType === 'self' ? '0' : deliveryEstimate > 0 ? `${deliveryEstimate.toLocaleString()} ₸` : 'Рассчитывается'}</span>
              </div>
              {paymentMethod === PaymentMethod.ESCROW && (
                <div className="flex justify-between text-green-700">
                  <span>Комиссия Гаранта (2%)</span>
                  <span>{serviceFee.toLocaleString()} ₸</span>
                </div>
              )}
            </div>
            <div className="flex justify-between text-xl font-bold text-gray-900 mb-6">
              <span>Итого:</span>
              <span>{finalTotal.toLocaleString()} ₸</span>
            </div>

            <button 
              onClick={handlePlaceOrder}
              disabled={!contractSigned || loading}
              className={`w-full py-4 rounded-lg font-bold text-lg text-white transition flex justify-center items-center ${!contractSigned || loading ? 'bg-gray-300 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
            >
              {loading ? (
                <span>Обработка...</span>
              ) : (
                <span>Оформить сделку</span>
              )}
            </button>
            <button onClick={() => setStep(2)} className="w-full mt-3 text-center text-sm text-gray-500 hover:text-gray-700">Назад</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
