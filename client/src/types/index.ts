// Типы для объявлений
export type AdStatus = 'pending' | 'approved' | 'rejected' | 'draft';
export type AdPriority = 'normal' | 'urgent';
export type SortBy = 'createdAt' | 'price' | 'priority';
export type SortOrder = 'asc' | 'desc';
export type StatsPeriod = 'today' | 'week' | 'month';

export interface Seller {
  id: number;
  name: string;
  rating: string;
  totalAds: number;
  registeredAt: string;
}

export interface ModerationHistoryEntry {
  id: number;
  moderatorId: number;
  moderatorName: string;
  action: 'approved' | 'rejected' | 'requestChanges';
  reason: string | null;
  comment: string;
  timestamp: string;
}

export interface Ad {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  categoryId: number;
  status: AdStatus;
  priority: AdPriority;
  createdAt: string;
  updatedAt: string;
  images: string[];
  seller: Seller;
  characteristics: Record<string, string>;
  moderationHistory: ModerationHistoryEntry[];
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export interface AdsResponse {
  ads: Ad[];
  pagination: Pagination;
}

export interface GetAdsParams {
  page?: number;
  limit?: number;
  status?: AdStatus | AdStatus[];
  categoryId?: string;
  minPrice?: string;
  maxPrice?: string;
  search?: string;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
}

export interface SummaryStats {
  totalReviewed: number;
  totalReviewedToday: number;
  totalReviewedThisWeek: number;
  totalReviewedThisMonth: number;
  approvedPercentage: number;
  rejectedPercentage: number;
  requestChangesPercentage: number;
  averageReviewTime: number;
}

export interface ActivityChartData {
  date: string;
  approved: number;
  rejected: number;
  requestChanges: number;
}

export interface DecisionsChartData {
  approved: number;
  rejected: number;
  requestChanges: number;
}

export interface CategoriesChartData {
  [category: string]: number;
}

