import React, { useState, useEffect, useRef } from 'react';
import { MOCK_PRODUCTS } from './mockData';
import { CATEGORY_TREE, CategoryNode, isCategoryMatch, getFlatCategoryList, KAZAKHSTAN_CITIES } from './constants';
import { Product, OrderItem, User, UserRole, SupplierRegistrationForm, BuyerRegistrationForm } from './types';
import Dashboard from './components/Dashboard';
import Checkout from './components/Checkout';
import AIChat from './components/AIChat';
import Login from './components/Login';
import SupplierRegistration from './components/SupplierRegistration';
import BuyerRegistration from './components/BuyerRegistration';
import { 
  Menu, X, Search, ShoppingCart, User as UserIcon, LogOut, 
  MapPin, Filter, Star, FileText, CheckSquare, Phone, ShieldCheck, ChevronRight,
  AlertCircle, Box, Layers, ArrowLeft, Home, Building
} from './components/Icons';

// View States
enum View {
  HOME = 'HOME',
  CATALOG = 'CATALOG',
  PRODUCT_DETAIL = 'PRODUCT_DETAIL',
  CART = 'CART',
  DASHBOARD = 'DASHBOARD',
  LOGIN = 'LOGIN',
  REGISTER_SUPPLIER = 'REGISTER_SUPPLIER',
  REGISTER_BUYER = 'REGISTER_BUYER'
}

interface SearchSuggestion {
  type: 'product' | 'category';
  text: string;
  value: string; // Full category path or product name
}

const App: React.FC = () => {
  // Application State
  const [currentView, setCurrentView] = useState<View>(View.HOME);
  const [viewHistory, setViewHistory] = useState<View[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все категории');
  const [filterRegion, setFilterRegion] = useState('');
  const [filterInStock, setFilterInStock] = useState(false);
  const [filterPriceRange, setFilterPriceRange] = useState<{min: string, max: string}>({ min: '', max: '' });
  
  // Search Suggestions State
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showHeaderSuggestions, setShowHeaderSuggestions] = useState(false);
  const [showHeroSuggestions, setShowHeroSuggestions] = useState(false);
  
  // Advanced Filters
  const [filterDocs, setFilterDocs] = useState({
    invoice: false, // Счет-фактура
    waybill: false, // Накладная
    certificate: false, // Сертификат
    passport: false // Паспорт
  });
  
  const [filterServices, setFilterServices] = useState({
    support: false, // Техподдержка
    installation: false // Монтаж
  });

  // Category Accordion State
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  // Mobile Menu
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Derived Data
  const availableRegions = KAZAKHSTAN_CITIES;

  // Navigation Helper
  const navigateTo = (view: View) => {
    if (view === currentView) return;
    setViewHistory(prev => [...prev, currentView]);
    setCurrentView(view);
    window.scrollTo(0, 0);
  };

  const handleGlobalBack = () => {
    if (viewHistory.length === 0) {
      setCurrentView(View.HOME);
      return;
    }
    const newHistory = [...viewHistory];
    const prevView = newHistory.pop();
    setViewHistory(newHistory);
    if (prevView) {
      setCurrentView(prevView);
      window.scrollTo(0, 0);
    }
  };

  const handleGoHome = () => {
    setViewHistory([]); // Clear history when going home
    setCurrentView(View.HOME);
    window.scrollTo(0, 0);
  };

  // Logic: Search Suggestions
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const lowerQuery = searchQuery.toLowerCase();
    const results: SearchSuggestion[] = [];

    // 1. Find matching categories
    const flatCategories = getFlatCategoryList();
    const matchedCategories = flatCategories
      .filter(cat => cat.toLowerCase().includes(lowerQuery))
      .slice(0, 3)
      .map(cat => ({
        type: 'category' as const,
        text: cat.split(' > ').pop() || cat,
        value: cat
      }));
    
    results.push(...matchedCategories);

    // 2. Find matching products (unique names)
    const uniqueProductNames = Array.from(new Set(MOCK_PRODUCTS.map(p => p.name)));
    const matchedProducts = uniqueProductNames
      .filter(name => name.toLowerCase().includes(lowerQuery))
      .slice(0, 5)
      .map(name => ({
        type: 'product' as const,
        text: name,
        value: name
      }));

    results.push(...matchedProducts);
    setSuggestions(results);

  }, [searchQuery]);

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    if (suggestion.type === 'category') {
      setSelectedCategory(suggestion.value);
      setSearchQuery(''); // Clear search query when category is selected
    } else {
      setSearchQuery(suggestion.text);
    }
    setShowHeaderSuggestions(false);
    setShowHeroSuggestions(false);
    navigateTo(View.CATALOG);
  };

  // Handlers
  const handleLogin = (role: UserRole) => {
    let userName = 'Пользователь';
    let companyName = 'Моя Компания';
    let bin = '000000000000';
    
    if (role === UserRole.SUPPLIER) {
       userName = 'Иван Поставщиков';
       companyName = 'ТОО СтройМастер';
       bin = '123456789012';
    } else if (role === UserRole.BUYER) {
       userName = 'Алексей Закупщик';
       companyName = 'АО ПромСтрой';
       bin = '987654321098';
    } else if (role === UserRole.MODERATOR) {
       userName = 'Модератор';
       companyName = 'Администрация';
    }

    setCurrentUser({
      id: role === UserRole.MODERATOR ? 'mod1' : 'u1',
      name: userName,
      companyName: companyName,
      bin: bin,
      role: role,
      isVerified: true,
      balance: role === UserRole.BUYER ? 15000000 : 0
    });
    navigateTo(View.DASHBOARD);
  };

  const handleSupplierRegistrationComplete = (data: SupplierRegistrationForm) => {
    // In a real app, send data to backend
    console.log("Supplier Registration Data:", data);
    
    // Auto-login newly registered user
    setCurrentUser({
      id: 'new_supplier',
      name: data.directorName || 'Новый Поставщик',
      companyName: data.companyName || 'Моя Компания',
      bin: data.bin,
      role: UserRole.SUPPLIER,
      isVerified: false // Needs manual verification by admin
    });
    navigateTo(View.DASHBOARD);
  };

  const handleBuyerRegistrationComplete = (data: BuyerRegistrationForm) => {
    console.log("Buyer Registration Data:", data);
    setCurrentUser({
      id: 'new_buyer',
      name: data.directorName || 'Новый Заказчик',
      companyName: data.companyName || 'Моя Компания',
      bin: data.bin,
      role: UserRole.BUYER,
      isVerified: true, // Assuming buyers can start immediately, or set to false
      balance: 0
    });
    navigateTo(View.DASHBOARD);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    handleGoHome();
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const toggleCategoryExpand = (catName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedCategories(prev => ({ ...prev, [catName]: !prev[catName] }));
  };

  const handleCategorySelect = (fullPath: string) => {
    setSelectedCategory(fullPath);
    // Ensure parent categories are expanded
    const parts = fullPath.split(' > ');
    if (parts.length > 1) {
      const newExpanded = { ...expandedCategories };
      let currentPath = '';
      for (let i = 0; i < parts.length - 1; i++) {
        currentPath = currentPath ? `${currentPath} > ${parts[i]}` : parts[i];
        newExpanded[currentPath] = true;
      }
      setExpandedCategories(newExpanded);
    }
  };

  const filteredProducts = MOCK_PRODUCTS.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = isCategoryMatch(p.category, selectedCategory);
    const matchesRegion = !filterRegion || p.location === filterRegion;
    const matchesInStock = !filterInStock || p.inStock > 0;
    
    // Price Range Logic
    const minPrice = filterPriceRange.min ? parseInt(filterPriceRange.min) : 0;
    const maxPrice = filterPriceRange.max ? parseInt(filterPriceRange.max) : Infinity;
    const matchesPrice = p.price >= minPrice && p.price <= maxPrice;

    // Document Filters
    const matchesInvoice = !filterDocs.invoice || p.hasInvoice;
    const matchesWaybill = !filterDocs.waybill || p.hasWaybill;
    const matchesCertificate = !filterDocs.certificate || p.hasCertificates;
    const matchesPassport = !filterDocs.passport || p.hasPassport;

    // Service Filters
    const matchesSupport = !filterServices.support || p.hasTechSupport;
    const matchesInstallation = !filterServices.installation || p.hasInstallation;

    return matchesSearch && matchesCategory && matchesRegion && matchesInStock && matchesPrice &&
           matchesInvoice && matchesWaybill && matchesCertificate && matchesPassport &&
           matchesSupport && matchesInstallation;
  });

  // Recursive Category Item Component
  const CategoryItem: React.FC<{ node: CategoryNode, path?: string, level?: number }> = ({ node, path = '', level = 0 }) => {
    const currentPath = path ? `${path} > ${node.name}` : node.name;
    const isExpanded = expandedCategories[currentPath];
    const isSelected = selectedCategory === currentPath || (selectedCategory.startsWith(currentPath + ' > '));
    const hasChildren = node.subcategories && node.subcategories.length > 0;

    return (
      <div className="w-full">
        <div 
          className={`flex items-center justify-between px-2 py-1.5 rounded cursor-pointer transition text-sm
            ${selectedCategory === currentPath 
              ? 'bg-blue-50 text-[#1565C0] font-medium' 
              : 'text-gray-700 hover:bg-gray-50'
            }`}
          style={{ paddingLeft: `${level * 12 + 8}px` }}
          onClick={() => handleCategorySelect(currentPath)}
        >
          <span className="flex-1 truncate">{node.name}</span>
          {hasChildren && (
            <button 
              onClick={(e) => toggleCategoryExpand(currentPath, e)}
              className="p-1 text-gray-400 hover:text-[#1565C0] rounded-full hover:bg-blue-100 transition"
            >
              <ChevronRight size={14} className={`transform transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </button>
          )}
        </div>
        {hasChildren && isExpanded && (
          <div className="border-l border-gray-100 ml-3">
            {node.subcategories!.map((child, idx) => (
              <CategoryItem key={idx} node={child} path={currentPath} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  // Helper component for Search Suggestions Dropdown
  const SuggestionsDropdown = ({ show, onSelect }: { show: boolean, onSelect: (s: SearchSuggestion) => void }) => {
    if (!show || suggestions.length === 0) return null;

    return (
      <div className="absolute top-full left-0 right-0 bg-white rounded-b-lg shadow-xl border-x border-b border-gray-100 z-50 mt-1 overflow-hidden animate-fadeIn">
        {suggestions.map((suggestion, idx) => (
          <div 
            key={idx}
            className="px-4 py-3 hover:bg-blue-50 cursor-pointer flex items-center gap-3 border-b border-gray-50 last:border-0 transition"
            onMouseDown={() => onSelect(suggestion)} // onMouseDown fires before onBlur
          >
            <div className={`p-1.5 rounded-md ${suggestion.type === 'category' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
              {suggestion.type === 'category' ? <Layers size={14} /> : <Box size={14} />}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">{suggestion.text}</p>
              {suggestion.type === 'category' && (
                <p className="text-[10px] text-gray-400 uppercase tracking-wide">Категория</p>
              )}
            </div>
            <div className="ml-auto text-gray-300">
              <ChevronRight size={14} />
            </div>
          </div>
        ))}
      </div>
    );
  };

  // --- Render Views ---

  const renderHeader = () => (
    <div className="sticky top-0 z-40 font-sans shadow-sm">
      {/* Global Safety Warning Banner */}
      <div className="bg-red-50 text-red-900 text-xs py-1.5 px-4 text-center border-b border-red-100 font-medium flex justify-center items-center gap-2">
        <ShieldCheck size={14} className="text-red-600"/>
        <span>Внимание! Не принимайте предложения в сторонних мессенджерах. Ведите переписку только в чате сайта для сохранения гарантий.</span>
      </div>
      
      {/* Main Header */}
      <header className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={handleGoHome}>
              <div className="w-8 h-8 bg-[#1565C0] rounded-lg flex items-center justify-center mr-2 shadow-sm">
                <span className="text-white font-bold text-xl">B</span>
              </div>
              <span className="font-bold text-xl text-gray-900 hidden md:block">BuildMarket<span className="text-[#1565C0]">.kz</span></span>
            </div>

            {/* Search Bar (Desktop) */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8 relative">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="Поиск материалов (цемент, кирпич...)"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#1565C0] focus:border-transparent transition"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setShowHeaderSuggestions(true)}
                  onBlur={() => setShowHeaderSuggestions(false)}
                />
                {/* Header Search Suggestions */}
                <SuggestionsDropdown show={showHeaderSuggestions} onSelect={handleSuggestionClick} />
              </div>
              <button 
                className="absolute right-0 top-0 bottom-0 bg-[#1565C0] text-white px-4 rounded-r-lg hover:bg-blue-700 transition flex items-center z-10"
                onClick={() => {
                  setShowHeaderSuggestions(false);
                  navigateTo(View.CATALOG);
                }}
              >
                <Search size={18} />
              </button>
            </div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center space-x-6">
              <div 
                className="relative cursor-pointer text-gray-600 hover:text-[#1565C0] transition"
                onClick={() => navigateTo(View.CART)}
              >
                <ShoppingCart size={24} />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#FF5722] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {cart.reduce((a,c) => a + c.quantity, 0)}
                  </span>
                )}
              </div>

              {currentUser ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-700 hidden lg:block">{currentUser.companyName}</span>
                  <div 
                    className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition ${currentUser.role === UserRole.MODERATOR ? 'bg-purple-100 text-purple-600 hover:bg-purple-200' : 'bg-blue-100 text-[#1565C0] hover:bg-blue-200'}`}
                    onClick={() => navigateTo(View.DASHBOARD)}
                  >
                    {currentUser.role === UserRole.MODERATOR ? <ShieldCheck size={18} /> : <UserIcon size={18} />}
                  </div>
                  <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition">
                    <LogOut size={18} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => navigateTo(View.LOGIN)}
                  className="text-sm font-bold text-[#1565C0] hover:text-blue-800 transition"
                >
                  Войти / Регистрация
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-500">
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Bar (Visible on all pages except Home) */}
      {currentView !== View.HOME && (
        <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
          <div className="max-w-7xl mx-auto flex items-center gap-4">
             <button 
               onClick={handleGlobalBack}
               className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-[#1565C0] transition"
             >
               <ArrowLeft size={16} />
               Назад
             </button>
             <div className="h-4 w-px bg-gray-300"></div>
             <button 
               onClick={handleGoHome}
               className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-[#1565C0] transition"
             >
               <Home size={16} />
               На Главную
             </button>
          </div>
        </div>
      )}
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pt-2 pb-4 space-y-3 animate-fadeIn">
          <input
            type="text"
            placeholder="Поиск..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-2 focus:ring-[#1565C0]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button onClick={() => { navigateTo(View.CATALOG); setMobileMenuOpen(false); }} className="block w-full text-left py-2 font-medium text-gray-700">Каталог</button>
          <button onClick={() => { navigateTo(View.CART); setMobileMenuOpen(false); }} className="block w-full text-left py-2 font-medium text-gray-700">Корзина ({cart.length})</button>
          {currentUser ? (
            <>
              <button onClick={() => { navigateTo(View.DASHBOARD); setMobileMenuOpen(false); }} className="block w-full text-left py-2 font-medium text-gray-700">Личный кабинет</button>
              <button onClick={handleLogout} className="block w-full text-left py-2 font-medium text-red-600">Выйти</button>
            </>
          ) : (
             <button onClick={() => { navigateTo(View.LOGIN); setMobileMenuOpen(false); }} className="block w-full text-left py-2 font-medium text-[#1565C0]">Войти</button>
          )}
        </div>
      )}
    </div>
  );

  const renderCatalog = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <div className="w-full md:w-72 flex-shrink-0 space-y-6">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold mb-4 flex items-center gap-2 text-gray-900"><Filter size={18}/> Фильтры</h3>
            
            {/* Price Range */}
            <div className="mb-6 border-b border-gray-100 pb-4">
              <label className="block text-sm font-medium mb-2 text-gray-700">Цена (₸)</label>
              <div className="flex gap-2">
                 <input 
                   type="number" 
                   placeholder="От" 
                   value={filterPriceRange.min}
                   onChange={(e) => setFilterPriceRange(prev => ({...prev, min: e.target.value}))}
                   className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                 />
                 <input 
                   type="number" 
                   placeholder="До" 
                   value={filterPriceRange.max}
                   onChange={(e) => setFilterPriceRange(prev => ({...prev, max: e.target.value}))}
                   className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                 />
              </div>
            </div>

            {/* Region */}
            <div className="mb-6 border-b border-gray-100 pb-4">
              <label className="block text-sm font-medium mb-2 text-gray-700">Регион</label>
              <select 
                className="w-full border border-gray-300 rounded p-2 text-sm bg-white"
                value={filterRegion}
                onChange={(e) => setFilterRegion(e.target.value)}
              >
                <option value="">Все регионы</option>
                {availableRegions.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div className="mb-4 max-h-[40vh] overflow-y-auto pr-1">
              <p className="block text-sm font-medium mb-2 text-gray-700">Категории</p>
              <button
                 onClick={() => setSelectedCategory('Все категории')}
                 className={`block w-full text-left px-2 py-1.5 rounded text-sm mb-1 transition ${
                   selectedCategory === 'Все категории' 
                     ? 'bg-blue-50 text-[#1565C0] font-medium' 
                     : 'text-gray-600 hover:bg-gray-50'
                 }`}
              >
                Все категории
              </button>
              <div className="space-y-0.5">
                {CATEGORY_TREE.map((node, idx) => (
                  <CategoryItem key={idx} node={node} />
                ))}
              </div>
            </div>

            <div className="border-t pt-4 space-y-3">
              <label className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-gray-50 p-1 rounded transition">
                <input 
                  type="checkbox" 
                  checked={filterInStock}
                  onChange={(e) => setFilterInStock(e.target.checked)}
                  className="rounded text-[#1565C0] focus:ring-[#1565C0]"
                />
                <span className="text-gray-700 font-medium">Только в наличии</span>
              </label>

              <div className="pt-2">
                <p className="text-xs font-bold text-gray-500 uppercase mb-2">Документы</p>
                <div className="space-y-1">
                  <label className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-gray-50 p-1 rounded">
                    <input type="checkbox" checked={filterDocs.invoice} onChange={(e) => setFilterDocs(prev => ({...prev, invoice: e.target.checked}))} className="rounded text-[#1565C0]" />
                    <span className="text-gray-700">Счет-фактура</span>
                  </label>
                   <label className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-gray-50 p-1 rounded">
                    <input type="checkbox" checked={filterDocs.waybill} onChange={(e) => setFilterDocs(prev => ({...prev, waybill: e.target.checked}))} className="rounded text-[#1565C0]" />
                    <span className="text-gray-700">Накладная</span>
                  </label>
                   <label className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-gray-50 p-1 rounded">
                    <input type="checkbox" checked={filterDocs.certificate} onChange={(e) => setFilterDocs(prev => ({...prev, certificate: e.target.checked}))} className="rounded text-[#1565C0]" />
                    <span className="text-gray-700">Сертификат (ГОСТ)</span>
                  </label>
                   <label className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-gray-50 p-1 rounded">
                    <input type="checkbox" checked={filterDocs.passport} onChange={(e) => setFilterDocs(prev => ({...prev, passport: e.target.checked}))} className="rounded text-[#1565C0]" />
                    <span className="text-gray-700">Паспорт качества</span>
                  </label>
                </div>
              </div>

               <div className="pt-2">
                <p className="text-xs font-bold text-gray-500 uppercase mb-2">Сервис</p>
                <div className="space-y-1">
                  <label className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-gray-50 p-1 rounded">
                    <input type="checkbox" checked={filterServices.support} onChange={(e) => setFilterServices(prev => ({...prev, support: e.target.checked}))} className="rounded text-[#1565C0]" />
                    <span className="text-gray-700">Тех. поддержка</span>
                  </label>
                   <label className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-gray-50 p-1 rounded">
                    <input type="checkbox" checked={filterServices.installation} onChange={(e) => setFilterServices(prev => ({...prev, installation: e.target.checked}))} className="rounded text-[#1565C0]" />
                    <span className="text-gray-700">Бригада монтажников</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {searchQuery ? `Результаты по запросу "${searchQuery}"` : selectedCategory.split(' > ').pop()}
            </h2>
            <span className="text-gray-500 text-sm bg-gray-100 px-3 py-1 rounded-full">{filteredProducts.length} товаров</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm">
              <p className="text-gray-500 mb-4 text-lg">В этой категории пока нет товаров.</p>
              <button onClick={() => {
                setSelectedCategory('Все категории');
                setFilterInStock(false);
                setFilterDocs({invoice: false, waybill: false, certificate: false, passport: false});
                setFilterPriceRange({min: '', max: ''});
                setFilterRegion('');
              }} className="text-[#1565C0] font-medium hover:underline border border-blue-200 px-4 py-2 rounded-lg bg-blue-50">
                Сбросить фильтры
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => {
                const categoryParts = product.category.split(' > ');
                const displayCategory = categoryParts.length > 1 ? categoryParts[categoryParts.length - 1] : product.category;
                
                return (
                  <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-blue-200 transition duration-300 overflow-hidden flex flex-col group">
                    <div className="h-48 bg-gray-100 relative overflow-hidden">
                       <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                       <div className="absolute top-2 left-2 flex flex-col gap-1">
                         {product.hasCertificates && (
                           <span className="bg-green-500 text-white text-[10px] px-2 py-1 rounded flex items-center gap-1 opacity-95 shadow-sm font-medium">
                             <CheckSquare size={10} /> ГОСТ
                           </span>
                         )}
                         {product.hasTechSupport && (
                           <span className="bg-[#1565C0] text-white text-[10px] px-2 py-1 rounded flex items-center gap-1 opacity-95 shadow-sm font-medium">
                             <Phone size={10} /> Поддержка
                           </span>
                         )}
                       </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-[#1565C0] bg-blue-50 px-2 py-0.5 rounded truncate max-w-[150px] font-medium">{displayCategory}</span>
                        <div className="flex items-center text-yellow-500 text-xs font-bold flex-shrink-0 bg-yellow-50 px-1.5 py-0.5 rounded">
                           <Star size={12} fill="currentColor" className="mr-1" /> {product.rating}
                        </div>
                      </div>
                      <h3 className="font-bold text-gray-900 mb-1 leading-tight line-clamp-2 h-10">{product.name}</h3>
                      <p className="text-sm text-gray-500 mb-4 truncate">{product.supplierName} • {product.location}</p>
                      
                      <div className="mt-auto pt-4 border-t border-gray-100">
                        <div className="flex justify-between items-end mb-3">
                          <div>
                            <span className="block text-lg font-bold text-gray-900">{product.price.toLocaleString()} {product.currency}</span>
                            <span className="text-xs text-gray-400">за {product.unit}</span>
                          </div>
                          <div className="text-right text-xs">
                            <div className={`${product.inStock > 0 ? 'text-green-600 font-medium' : 'text-red-500'}`}>
                              {product.inStock > 0 ? `${product.inStock} в наличии` : 'Нет в наличии'}
                            </div>
                            {product.onOrderAvailable > 0 && (
                               <div className="text-orange-500">+{product.onOrderAvailable} под заказ</div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => { setSelectedProduct(product); navigateTo(View.PRODUCT_DETAIL); }}
                            className="flex-1 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                          >
                            Подробнее
                          </button>
                          <button 
                             onClick={() => addToCart(product)}
                             className="flex-1 py-2 text-sm font-bold text-white bg-[#1565C0] rounded-lg hover:bg-blue-700 transition shadow-sm hover:shadow-blue-200"
                          >
                            В корзину
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderProductDetail = () => {
    if (!selectedProduct) return null;
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 font-sans">
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="h-96 bg-gray-50 p-8 flex items-center justify-center border-r border-gray-100">
              <img src={selectedProduct.image} alt={selectedProduct.name} className="max-h-full max-w-full object-contain hover:scale-105 transition duration-500" />
            </div>
            
            <div className="p-8">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-[#1565C0] text-sm font-bold bg-blue-50 px-2 py-1 rounded">{selectedProduct.category.split(' > ').join(' / ')}</span>
                {selectedProduct.hasCertificates && <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-medium flex items-center gap-1"><CheckSquare size={12}/> Сертификат</span>}
                {selectedProduct.hasPassport && <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-medium">Паспорт</span>}
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{selectedProduct.name}</h1>
              
              <div className="flex items-center mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex-1">
                  <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Поставщик</p>
                  <p className="font-bold text-gray-900 text-lg">{selectedProduct.supplierName}</p>
                  <div className="flex items-center text-xs text-yellow-600 mt-1 font-medium">
                    <Star size={14} fill="currentColor" /> <span className="ml-1">{selectedProduct.rating} / 5.0 ({selectedProduct.reviewsCount} отзывов)</span>
                  </div>
                </div>
                <div className="border-l border-gray-200 pl-4 ml-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Локация</p>
                  <p className="font-medium flex items-center gap-1 text-gray-900"><MapPin size={16} className="text-[#1565C0]"/> {selectedProduct.location}</p>
                </div>
              </div>

              <div className="prose text-gray-600 mb-6 leading-relaxed">
                <p>{selectedProduct.description}</p>
              </div>

              {/* Service Badges */}
              <div className="flex flex-wrap gap-3 mb-8">
                {selectedProduct.hasTechSupport && (
                  <div className="flex items-center gap-2 text-sm text-[#1565C0] bg-blue-50 px-4 py-2 rounded-lg font-medium border border-blue-100">
                    <Phone size={18} />
                    <span>Доступна тех. консультация</span>
                  </div>
                )}
                {selectedProduct.hasInstallation && (
                  <div className="flex items-center gap-2 text-sm text-[#FF5722] bg-orange-50 px-4 py-2 rounded-lg font-medium border border-orange-100">
                    <UserIcon size={18} />
                    <span>Есть бригада монтажников</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8 text-sm">
                {Object.entries(selectedProduct.specs).map(([key, value]) => (
                  <div key={key} className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-500">{key}</span>
                    <span className="font-medium text-gray-900">{value}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                <div>
                   <span className="text-3xl font-bold text-[#1565C0]">{selectedProduct.price.toLocaleString()} {selectedProduct.currency}</span>
                   <span className="text-gray-500 ml-2 font-medium">/ {selectedProduct.unit}</span>
                   <div className="text-xs mt-1 font-medium">
                     <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded">{selectedProduct.inStock} в наличии</span>
                     {selectedProduct.onOrderAvailable > 0 && <span className="text-orange-500 bg-orange-50 px-2 py-0.5 rounded ml-2">+{selectedProduct.onOrderAvailable} под заказ</span>}
                   </div>
                </div>
                <button 
                  onClick={() => addToCart(selectedProduct)}
                  className="bg-[#1565C0] text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition transform hover:-translate-y-0.5"
                >
                  Добавить в заказ
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900">
      {renderHeader()}
      
      <main>
        {currentView === View.HOME && (
          <div>
            <div className="bg-[#1565C0] py-24 px-4 text-center text-white bg-[url('https://images.unsplash.com/photo-1504307651254-35680f356dfd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center bg-blend-multiply relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-[#1565C0] to-transparent opacity-80"></div>
              <div className="relative z-10 max-w-4xl mx-auto">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight leading-tight">
                  С нами ваша стройка будет дешевле!
                </h1>
                <p className="text-xl md:text-2xl text-blue-100 mb-10 leading-relaxed font-light">
                  Единая платформа для строительного бизнеса. Надежные поставки, прозрачные цены от производителей, официальных дилеров и представительств.
                </p>
                <div className="bg-white p-2 rounded-xl shadow-2xl flex flex-col md:flex-row gap-2 max-w-3xl mx-auto relative">
                  {/* Region Select */}
                  <div className="w-full md:w-1/4 relative border-r border-gray-200">
                     <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                     <select
                        className="w-full pl-10 pr-4 py-4 rounded-lg text-gray-900 focus:outline-none focus:bg-gray-50 appearance-none bg-white cursor-pointer font-medium"
                        value={filterRegion}
                        onChange={(e) => setFilterRegion(e.target.value)}
                     >
                        <option value="">Все регионы</option>
                        {availableRegions.map(loc => (
                           <option key={loc} value={loc}>{loc}</option>
                        ))}
                     </select>
                  </div>

                  <div className="flex-1 relative">
                    <input 
                      type="text" 
                      placeholder="Что вы ищете? (Например: Арматура 12мм)"
                      className="w-full px-4 py-4 rounded-lg text-gray-900 focus:outline-none focus:bg-gray-50 font-medium placeholder-gray-400"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onFocus={() => setShowHeroSuggestions(true)}
                      onBlur={() => setShowHeroSuggestions(false)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                           setShowHeroSuggestions(false);
                           navigateTo(View.CATALOG);
                        }
                      }}
                    />
                    {/* Hero Search Suggestions */}
                    <div className="text-left text-gray-900">
                       <SuggestionsDropdown show={showHeroSuggestions} onSelect={handleSuggestionClick} />
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => {
                      setShowHeroSuggestions(false);
                      navigateTo(View.CATALOG);
                    }}
                    className="bg-[#FF5722] hover:bg-[#F4511E] text-white px-8 py-4 rounded-lg font-bold text-lg transition shadow-md z-10"
                  >
                    Найти
                  </button>
                </div>
              </div>
            </div>

            {/* CTA Banners Section */}
            <div className="max-w-7xl mx-auto px-4 -mt-10 relative z-20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Buyer Banner */}
                <div 
                  onClick={() => navigateTo(View.REGISTER_BUYER)}
                  className="bg-white rounded-2xl p-8 shadow-xl border-l-4 border-[#1565C0] cursor-pointer hover:shadow-2xl transition transform hover:-translate-y-1 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
                      <ShoppingCart size={100} className="text-[#1565C0]" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 pr-10">Вам нужны стройматериалы?</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Просто заполните заявку и все производители и продавцы кто продаёт этот материал увидят Вашу заявку и дадут своё Вам КП. Вам останется только выбрать!
                  </p>
                  <span className="inline-flex items-center text-[#1565C0] font-bold group-hover:underline">
                    Заполнить заявку <ChevronRight className="ml-2" size={20} />
                  </span>
                </div>

                {/* Supplier Banner */}
                <div 
                  onClick={() => navigateTo(View.REGISTER_SUPPLIER)}
                  className="bg-white rounded-2xl p-8 shadow-xl border-l-4 border-[#FF5722] cursor-pointer hover:shadow-2xl transition transform hover:-translate-y-1 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
                      <Building size={100} className="text-[#FF5722]" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 pr-10">Вы производитель или продавец строительных материалов?</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Просто заполните анкету о своих материалах и когда появится запрос на Ваш товар - к Вам придёт запрос!
                  </p>
                  <span className="inline-flex items-center text-[#FF5722] font-bold group-hover:underline">
                    Заполнить анкету <ChevronRight className="ml-2" size={20} />
                  </span>
                </div>
              </div>
            </div>
            
            {/* Features Section */}
            <div className="max-w-7xl mx-auto px-4 py-20">
              <h2 className="text-3xl font-bold text-center mb-16 text-gray-900">Почему выбирают BuildMarket</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                 <div className="text-center p-8 bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-gray-100">
                   <div className="bg-blue-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#1565C0] transform rotate-3 hover:rotate-0 transition">
                     <ShieldCheck size={40} />
                   </div>
                   <h3 className="font-bold text-xl mb-3 text-gray-900">Безопасная сделка</h3>
                   <p className="text-gray-500 leading-relaxed">Система "Гарант" и проверка всех поставщиков. Деньги перечисляются только после приемки.</p>
                 </div>
                 <div className="text-center p-8 bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-gray-100">
                   <div className="bg-blue-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#1565C0] transform -rotate-3 hover:rotate-0 transition">
                     <FileText size={40} />
                   </div>
                   <h3 className="font-bold text-xl mb-3 text-gray-900">Полный документооборот</h3>
                   <p className="text-gray-500 leading-relaxed">Автоматическая генерация договоров, счетов и накладных. Поддержка ЭЦП и QR-приемки.</p>
                 </div>
                 <div className="text-center p-8 bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-gray-100">
                   <div className="bg-blue-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#1565C0] transform rotate-3 hover:rotate-0 transition">
                     <Phone size={40} />
                   </div>
                   <h3 className="font-bold text-xl mb-3 text-gray-900">Поддержка 24/7</h3>
                   <p className="text-gray-500 leading-relaxed">ИИ-помощник для мгновенных ответов и живые операторы для решения любых вопросов.</p>
                 </div>
              </div>
            </div>
            
            {/* Catalog Preview Grid */}
             <div className="bg-gray-100 py-16">
              <div className="max-w-7xl mx-auto px-4">
                 <div className="flex justify-between items-center mb-10">
                   <h2 className="text-2xl font-bold text-gray-900">Популярные категории</h2>
                   <button onClick={() => navigateTo(View.CATALOG)} className="text-[#1565C0] font-bold hover:underline flex items-center">
                     Весь каталог <ChevronRight size={18} />
                   </button>
                 </div>
                 <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {/* Just visual placeholders for categories */}
                    {['Цемент', 'Кирпич', 'Арматура', 'Изоляция', 'Кровля', 'Инструмент'].map((cat, i) => (
                       <div key={i} onClick={() => navigateTo(View.CATALOG)} className="bg-white p-6 rounded-xl text-center cursor-pointer hover:shadow-md transition group">
                          <div className="w-12 h-12 bg-gray-100 rounded-full mx-auto mb-3 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-[#1565C0] transition">
                             <div className="w-6 h-6 bg-current opacity-20 rounded"></div>
                          </div>
                          <p className="font-medium text-gray-900">{cat}</p>
                       </div>
                    ))}
                 </div>
              </div>
            </div>
          </div>
        )}

        {currentView === View.LOGIN && (
          <Login 
            onBack={handleGlobalBack}
            onLogin={handleLogin}
            onRegister={(role) => navigateTo(role === UserRole.SUPPLIER ? View.REGISTER_SUPPLIER : View.REGISTER_BUYER)}
          />
        )}
        {currentView === View.REGISTER_SUPPLIER && (
          <SupplierRegistration 
            onBack={handleGlobalBack}
            onComplete={handleSupplierRegistrationComplete}
          />
        )}
        {currentView === View.REGISTER_BUYER && (
          <BuyerRegistration 
            onBack={handleGlobalBack}
            onComplete={handleBuyerRegistrationComplete}
          />
        )}
        {currentView === View.CATALOG && renderCatalog()}
        {currentView === View.PRODUCT_DETAIL && renderProductDetail()}
        {currentView === View.CART && (
          <Checkout 
            cart={cart} 
            onBack={handleGlobalBack}
            onPlaceOrder={() => {
              setCart([]);
              navigateTo(View.DASHBOARD);
            }} 
          />
        )}
        {currentView === View.DASHBOARD && currentUser && (
          <Dashboard user={currentUser} onBack={handleLogout} />
        )}
      </main>

      {/* Shared Footer */}
      <footer className="bg-gray-900 text-gray-400 py-16 font-sans">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1">
            <h4 className="text-white font-bold text-2xl mb-6">BuildMarket<span className="text-[#1565C0]">.kz</span></h4>
            <p className="text-sm leading-relaxed mb-6">Единая платформа для строительного бизнеса. Надежные поставки, прозрачные цены от производителей, официальных дилеров и представительств.</p>
            <div className="flex gap-4">
               {/* Social placeholders */}
               <div className="w-8 h-8 bg-gray-800 rounded-full hover:bg-[#1565C0] transition cursor-pointer"></div>
               <div className="w-8 h-8 bg-gray-800 rounded-full hover:bg-[#1565C0] transition cursor-pointer"></div>
               <div className="w-8 h-8 bg-gray-800 rounded-full hover:bg-[#1565C0] transition cursor-pointer"></div>
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 text-lg">Покупателям</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition">Каталог товаров</a></li>
              <li><a href="#" className="hover:text-white transition">Проверенные поставщики</a></li>
              <li><a href="#" className="hover:text-white transition">Безопасная сделка (Гарант)</a></li>
              <li><a href="#" className="hover:text-white transition">Услуги логистики</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 text-lg">Поставщикам</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition">Стать партнером</a></li>
              <li><a href="#" className="hover:text-white transition">Тарифы размещения</a></li>
              <li><a href="#" className="hover:text-white transition">Реклама на площадке</a></li>
              <li><a href="#" className="hover:text-white transition">API документация</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 text-lg">Контакты</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2"><Phone size={16}/> 8 (800) 555-35-35</li>
              <li className="flex items-center gap-2"><span className="text-lg">@</span> support@buildmarket.kz</li>
              <li className="flex items-center gap-2"><MapPin size={16}/> г. Астана, ул. Достык 16</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-gray-800 text-center text-xs flex flex-col md:flex-row justify-between items-center gap-4">
          <span>© 2025 BuildMarket.kz. Все права защищены.</span>
          <div className="flex gap-6">
             <a href="#" className="hover:text-white">Пользовательское соглашение</a>
             <a href="#" className="hover:text-white">Политика конфиденциальности</a>
          </div>
        </div>
      </footer>

      {/* Global AI Chat Widget */}
      <AIChat />
    </div>
  );
};

export default App;