import type { Timestamp } from 'firebase/firestore';

export type LanguageCode = 'en' | 'pt' | 'ne';

export type TabId = 'home' | 'housing' | 'services' | 'prices' | 'profile' | 'admin';

export type AdminSubTabId =
  | 'verification'
  | 'flagged'
  | 'priceReview'
  | 'announcements';

export type ServiceSubTabId = 'aimaChecklist' | 'lawyers' | 'transport' | 'trades';

export type HousingSubTabId = 'rooms' | 'jobs';

export type RoomType =
  | 'Private Room'
  | 'Shared Room'
  | 'Studio / T0'
  | '1-Bedroom / T1';

export type JobLanguageRequirement =
  | 'English OK'
  | 'Portuguese Required'
  | 'Nepali / English OK';

export type AimaRouteId =
  | 'first_permit'
  | 'renewal'
  | 'family_reunification'
  | 'cplp';

export type PortugalCity =
  | 'Lisbon'
  | 'Porto'
  | 'Braga'
  | 'Faro'
  | 'Setúbal'
  | 'Coimbra'
  | 'Other';

export type AccountRole =
  | 'Regular Member'
  | 'Verified Lawyer'
  | 'Verified Driver'
  | 'Local Technician/Tradesperson'
  | 'Landlord/Employer';

export type ProviderRole = Exclude<AccountRole, 'Regular Member'>;

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  city: PortugalCity;
  role: AccountRole;
  verificationStatus: VerificationStatus;
  preferredLanguage?: LanguageCode;
  isAdmin?: boolean;
  isPriceContributor?: boolean;
  priceContributionsCount?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface VerificationRequest {
  userId: string;
  applicantName: string;
  requestedRole: ProviderRole;
  city: PortugalCity;
  nifOrRegistration: string;
  notes: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type AnnouncementCity =
  | 'All Portugal'
  | 'Lisbon'
  | 'Porto'
  | 'Braga'
  | 'Faro'
  | 'Setúbal'
  | 'Coimbra';

export type AnnouncementUrgency = 'urgent' | 'advisory' | 'update';

export interface Announcement {
  id: string;
  titleEn: string;
  titlePt: string;
  titleNe: string;
  bodyEn: string;
  bodyPt: string;
  bodyNe: string;
  city: AnnouncementCity;
  urgency: AnnouncementUrgency;
  isArchived?: boolean;
  authorId: string;
  publishedAt?: Timestamp;
}

export interface AimaChecklistProgress {
  routeId: AimaRouteId;
  completedIds: string[];
  updatedAt?: Timestamp;
}

export interface LawyerProfile {
  id: string;
  fullName: string;
  lawFirm: string;
  city: 'Lisbon' | 'Porto' | 'Braga' | 'Faro' | 'Setúbal' | 'Coimbra';
  languages: string[];
  consultationFee: string;
  cedulaNumber: string;
  specialties: string;
  isSample: boolean;
  createdAt?: Timestamp;
}

export interface ConsultationRequest {
  id?: string;
  userId: string;
  lawyerId: string;
  lawyerName: string;
  cedulaNumber: string;
  clientName: string;
  whatsapp: string;
  issueSummary: string;
  preferredDate: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AimaRide {
  id: string;
  departurePoint: string;
  destinationCenter: string;
  tripDate: string;
  departureTime: string;
  driverId: string;
  driverName: string;
  driverVerified: boolean;
  vehicleModel: string;
  totalSeats: number;
  availableSeats: number;
  costPerSeat: number;
  isSample: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RideBooking {
  rideId: string;
  userId: string;
  passengerName: string;
  seatsReserved: number;
  createdAt?: Timestamp;
}

export interface HousingListing {
  id: string;
  title: string;
  neighborhood: string;
  city: PortugalCity;
  monthlyRent: number;
  roomType: RoomType;
  photoUrl: string;
  billsIncluded: boolean;
  writtenContract: boolean;
  juntaAllowed: boolean;
  description: string;
  whatsapp: string;
  posterId: string;
  posterName: string;
  posterVerified: boolean;
  reportCount: number;
  isSample: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface JobListing {
  id: string;
  title: string;
  companyName: string;
  city: PortugalCity;
  payRate: string;
  workContract: boolean;
  languageRequirement: JobLanguageRequirement;
  immediateStart: boolean;
  description: string;
  posterId: string;
  posterName: string;
  posterVerified: boolean;
  reportCount: number;
  isSample: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface JobApplication {
  id?: string;
  applicantId: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  posterId: string;
  applicantName: string;
  whatsapp: string;
  experienceSummary: string;
  availability: string;
  status: 'pending' | 'reviewed' | 'withdrawn';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const PORTUGAL_CITIES: PortugalCity[] = [
  'Lisbon',
  'Porto',
  'Braga',
  'Faro',
  'Setúbal',
  'Coimbra',
  'Other',
];

export const ROOM_TYPES: RoomType[] = [
  'Private Room',
  'Shared Room',
  'Studio / T0',
  '1-Bedroom / T1',
];

export const JOB_LANGUAGE_OPTIONS: JobLanguageRequirement[] = [
  'English OK',
  'Portuguese Required',
  'Nepali / English OK',
];

export type TradeCategory =
  | 'Electrician'
  | 'Plumber'
  | 'Movers & Van'
  | 'Handyman & Painting'
  | 'Appliance Repair';

export const TRADE_CATEGORIES: TradeCategory[] = [
  'Electrician',
  'Plumber',
  'Movers & Van',
  'Handyman & Painting',
  'Appliance Repair',
];

export interface Tradesperson {
  id: string;
  providerId: string;
  providerName: string;
  category: TradeCategory;
  citiesServed: PortugalCity[];
  languages: string[];
  callOutFee: number;
  hourlyRate: number;
  rateLabel: string;
  emergencyAvailable: boolean;
  phone: string;
  whatsapp: string;
  bio: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  averageRating: number;
  reviewCount: number;
  isSample: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TradeReview {
  id: string;
  tradeId: string;
  reviewerId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt?: Timestamp;
}

export type SupermarketId =
  | 'Continente'
  | 'Pingo Doce'
  | 'Lidl'
  | 'Aldi'
  | 'Auchan';

export const SUPERMARKET_IDS: SupermarketId[] = [
  'Continente',
  'Pingo Doce',
  'Lidl',
  'Aldi',
  'Auchan',
];

export type GroceryCategory =
  | 'Rice & Grains'
  | 'Dairy & Eggs'
  | 'Meat & Fish'
  | 'Cooking Oil & Spices'
  | 'Fruits & Vegetables'
  | 'Household & Hygiene';

export const GROCERY_CATEGORIES: GroceryCategory[] = [
  'Rice & Grains',
  'Dairy & Eggs',
  'Meat & Fish',
  'Cooking Oil & Spices',
  'Fruits & Vegetables',
  'Household & Hygiene',
];

export interface SupermarketProduct {
  id: string;
  namePt: string;
  nameEn: string;
  nameNe: string;
  brand: string;
  packageSize: string;
  unitQuantity: number;
  unitMeasure: 'kg' | 'L' | 'un';
  category: GroceryCategory;
  prices: Record<SupermarketId, number>;
  promoStores: SupermarketId[];
  lastUpdatedBy: string;
  priceReviewStatus?: 'pending' | 'verified';
  isSample: boolean;
  updatedAt?: Timestamp;
}

export interface ShoppingBasketItem {
  productId: string;
  quantity: number;
  updatedAt?: Timestamp;
}

export interface ScannedPriceTag {
  productName: string;
  brand: string;
  packageSize: string;
  priceEur: number;
  unitPrice: string;
  storeName: SupermarketId;
  isPromotion: boolean;
}

export const ACCOUNT_ROLES: AccountRole[] = [
  'Regular Member',
  'Verified Lawyer',
  'Verified Driver',
  'Local Technician/Tradesperson',
  'Landlord/Employer',
];

export const PROVIDER_ROLES: ProviderRole[] = [
  'Verified Lawyer',
  'Verified Driver',
  'Local Technician/Tradesperson',
  'Landlord/Employer',
];

export const ADMIN_EMAIL = 'ashishkc507@gmail.com';
export const ADMIN_EMAILS = [
  'ashishkc507@gmail.com',
  'ashishkc04@gmail.com',
] as const;
