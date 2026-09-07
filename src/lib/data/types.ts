import type { CrownLabelType } from "./scale";

export type UserRole = "collector" | "grader" | "admin";

export type RequestStatus =
  | "draft"
  | "paid"
  | "received"
  | "in_progress"
  | "completed"
  | "shipped"
  | "delivered"
  | "returned"
  | "cancelled"
  | "refunded"
  | "authentication_failed";

export interface User {
  id: number;
  name: string;
  lastName: string;
  email: string;
  passwordHash?: string;
  phone?: string;
  dni?: string;
  birthDate?: string;
  country?: string;
  role: UserRole;
  isActive?: boolean;
  registeredAt: string;
  emailNotifications?: boolean;
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string;
  awardedLoyaltyRuleIds?: number[];
  deletionRequestedAt?: string;
  rejectedTransfersCount?: number;
  loyaltyCooldownUntil?: string;
  privacyPolicyVersion?: string;
  privacyAcceptedAt?: string;
}

export interface Subgrades {
  centering: number | "N/A";
  corners: number | "N/A";
  edges: number | "N/A";
  surface: number | "N/A";
  ink: number | "N/A";
}

export interface ImperfectionMarker {
  id: string;
  side: "front" | "back";
  title: string;
  x: number;
  y: number;
  description: string;
  category?:
    | "scratch"
    | "whitening"
    | "print_line"
    | "crimp"
    | "dent"
    | "foil"
    | "anomaly"
    | "other";
  severity?: "minor" | "moderate" | "severe";
}

export interface GradingReport {
  id: string;
  requestId: string;
  cardId: number;
  grade: number;
  letter: string;
  gradeName: string;
  zScore: number;
  subgrades: Subgrades;
  frontImage: string;
  backImage: string;
  graderName: string;
  frontImageRaw: string;
  backImageRaw: string;
  dingImages: string[];
  imperfectionsMap: ImperfectionMarker[];
  graderNotes: string;
  gradedAt: string;
  crownLabel?: CrownLabelType;
  anomalyCode?: string;
  anomalyName?: string;
  isAuthenticOnly?: boolean;
  isAltered?: boolean;
}

export interface Certificate {
  id: string;
  number: string;
  reportId: string;
  isActive: boolean;
  issuedAt: string;
  provinceId?: string;
}

export interface RequestItem {
  id: string;
  requestId: string;
  cardId: number;
  quantity: number;
  expectedGrade: string;
}

export interface CardEntry {
  id: string;
  game: string;
  quantity: number;
}

export type ClientChannel = "whatsapp" | "instagram" | "counter" | "other";

export interface ClientInfo {
  name: string;
  phone: string;
  instagram?: string;
  address: string;
  channel: ClientChannel;
  email?: string;
  notes?: string;
}

export interface GradingRequest {
  id: string;
  userId: number;
  addressId: number;
  trackingNumber: string;
  serviceId: number;
  status: RequestStatus;
  idempotencyKey?: string;
  createdAt: string;
  estimatedDate: string;
  subtotal: number;
  shippingCost: number;
  insuranceCost: number;
  discountId?: number;
  discountCode?: string;
  discountAmount?: number;
  total: number;
  paymentMethod?: "transfer" | "mercadopago";
  receiptUrl?: string;
  carrier?: string;
  trackingCode?: string;
  trackingUrl?: string;
  cardEntries: CardEntry[];
  items: RequestItem[];
  clientInfo?: ClientInfo;
  transferExpiresAt?: string;
  refundedAt?: string;
  refundAmount?: number;
}

export interface Payment {
  id: string;
  requestId: string;
  method: string;
  amount: number;
  status: string;
  date: string;
}

export interface Service {
  id: number;
  name: string;
  pricePerCard: number;
  minDays: number;
  maxDays: number;
  estimatedDays: number;
  maxInsuredValue: number;
  isActive: boolean;
  minCards?: number;
  maxCards?: number;
}

export type DiscountType = "percentage" | "fixed";
export type DiscountScope = "global" | "individual";
export type LoyaltyTriggerType = "orders_count" | "total_spent";

export interface DiscountCode {
  id: number;
  code: string;
  type: DiscountType;
  value: number;
  scope: DiscountScope;
  assignedUserId?: number;
  maxUses: number;
  currentUses: number;
  expiresAt?: string;
  isActive: boolean;
  oncePerUser?: boolean;
  usedByUserIds?: number[];
  rewardTrigger?: LoyaltyTriggerType | "manual";
  rewardRuleId?: number;
}

export interface LoyaltyRule {
  id: number;
  name: string;
  triggerType: LoyaltyTriggerType;
  threshold: number;
  discountType: DiscountType;
  discountValue: number;
  validityDays: number;
  isActive: boolean;
  createdAt: string;
}

export type ReservationType = "checkout_15m" | "transfer_48h";

export interface StockReservation {
  id: string;
  type: ReservationType;
  requestId?: string;
  userId?: number;
  quantity: number;
  expiresAt: string;
  createdAt: string;
}

export interface StockWaitlistEntry {
  id: string;
  email: string;
  userId?: number;
  createdAt: string;
  notifiedAt?: string;
}

export interface SystemSettings {
  acrylicSlabStock: number;
  stockReservations?: StockReservation[];
  stockWaitlist?: StockWaitlistEntry[];
}

export interface Address {
  id: number;
  userId: number;
  country: string;
  region: string;
  city: string;
  postalCode: string;
  street: string;
  isPrimary: boolean;
}

export type ContactTopic = "consulta" | "envio" | "certificado" | "otro";
export type ContactThreadStatus =
  "pending" | "in_progress" | "resolved" | "closed";
export type MessageSenderRole = "client" | "guest" | "admin";

export interface ContactMessage {
  id: string;
  senderRole: MessageSenderRole;
  senderName: string;
  content: string;
  createdAt: string;
}

export interface ContactThread {
  id: string;
  userId?: number;
  name: string;
  email: string;
  topic: ContactTopic;
  subject: string;
  status: ContactThreadStatus;
  messages: ContactMessage[];
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ErrorReportStatus =
  "open" | "investigating" | "resolved" | "dismissed";

export interface ErrorReport {
  id: string;
  traceId: string;
  userId?: number;
  email: string;
  description: string;
  originUrl?: string;
  userAgent?: string;
  status: ErrorReportStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}
