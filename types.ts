

export enum UserRole {
  GUEST = 'GUEST',
  BUYER = 'BUYER',
  SUPPLIER = 'SUPPLIER',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR'
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: string;
  unit: string;
  supplierName: string;
  rating: number;
  reviewsCount: number;
  inStock: number;
  onOrderAvailable: number; // Available on request
  image: string;
  description: string;
  specs: Record<string, string>;
  // Documents
  hasCertificates: boolean; // Сертификат
  hasPassport: boolean; // Паспорт
  hasInvoice: boolean; // Счет-фактура
  hasWaybill: boolean; // Накладная
  hasOfficialWarranty: boolean;
  // Services
  hasTechSupport: boolean; // Тех. поддержка
  hasInstallation: boolean; // Монтаж
  
  deliveryOptions: {
    selfPickup: boolean;
    supplierDelivery: boolean;
    thirdParty: boolean;
  };
  location: string;
}

export interface OrderItem {
  product: Product;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  companyName: string;
  bin?: string; // БИН для юр лиц
  role: UserRole;
  isVerified: boolean;
  rating?: number;
  balance?: number; // Баланс для покупателя
}

export interface ConstructionObject {
  id: string;
  name: string;
  address: string;
  status: 'active' | 'completed' | 'planned';
  budget: number;
  spent: number;
}

export interface FinancialRecord {
  id: string;
  date: string;
  type: 'invoice' | 'payment' | 'refund';
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  description: string;
  documentUrl?: string;
}

// Chat System Types
export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  attachment?: {
    name: string;
    type: 'image' | 'file';
    url: string;
  };
}

export interface ChatThread {
  id: string;
  orderId: string; // Link to specific deal/order
  counterpartyName: string; // The other party (Supplier for Buyer, Buyer for Supplier)
  counterpartyRole: UserRole;
  lastMessage: string;
  lastMessageDate: string;
  unreadCount: number;
  status: 'active' | 'archived';
  archivedDate?: string; // Date when deal was closed
  messages: ChatMessage[];
}

export interface SupplierRegistrationForm {
  // Step 1: Account
  phone: string;
  email: string;
  password: string;
  // Step 2: Legal Info
  companyName: string; // Juridical name
  bin: string; // BIN/IIN
  address: string;
  directorName: string;
  directorRole: 'DIRECTOR' | 'REPRESENTATIVE';
  iban: string;
  bankName: string;
  // Step 3: Business Details
  description: string;
  categories: string[];
  hasDelivery: boolean;
  warehouseAddress: string;
  // Step 4: Documents (File objects for upload)
  docLicense: File | null;
  docRegistration: File | null;
  docVat: File | null;
  docCharter: File | null; // Ustav
  docPowerOfAttorney: File | null; // Doverennost if Representative
}

export interface BuyerRegistrationForm {
  // Step 1: Account
  phone: string;
  email: string;
  password: string;
  // Step 2: Legal Info
  companyName: string;
  bin: string;
  address: string;
  directorName: string;
  directorRole: 'DIRECTOR' | 'REPRESENTATIVE';
  iban: string;
  bankName: string;
  // Step 3: Construction Objects / Scope (Optional)
  mainRegion: string;
  // Step 4: Documents
  docRegistration: File | null;
  docVat: File | null;
  docCharter: File | null;
  docPowerOfAttorney: File | null;
}

export enum PaymentMethod {
  DIRECT = 'DIRECT',
  ESCROW = 'ESCROW' // "Гарант"
}

export enum DeliveryService {
  NONE = 'NONE',
  MANIPULATOR = 'MANIPULATOR', // Манипулятор
  LOADERS = 'LOADERS', // Грузчики
  INSTALLATION = 'INSTALLATION', // Бригада монтажников
  FLOOR_LIFT = 'FLOOR_LIFT' // Подъем на этаж
}

export enum DeliveryTerm {
  ALL_AT_ONCE = 'ALL_AT_ONCE', // Все сразу
  PARTIAL = 'PARTIAL', // Частями по мере поступления
  ON_REQUEST = 'ON_REQUEST' // По заявке (мере необходимости)
}