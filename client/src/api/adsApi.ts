import axios from 'axios';
import type {
  AdsResponse,
  Ad,
  GetAdsParams,
  SummaryStats,
  ActivityChartData,
  DecisionsChartData,
  CategoriesChartData,
  StatsPeriod
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000
});

export const getAds = async (params: GetAdsParams): Promise<AdsResponse> => {
  const { data } = await api.get<AdsResponse>('/ads', { params });
  return data;
};

export const getAd = async (id: string): Promise<Ad> => {
  const { data } = await api.get<Ad>(`/ads/${id}`);
  return data;
};

export const approveAd = async (id: string): Promise<{ message: string; ad: Ad }> => {
  const { data } = await api.post<{ message: string; ad: Ad }>(`/ads/${id}/approve`);
  return data;
};

export const rejectAd = async (
  id: string,
  reason: string,
  comment: string
): Promise<{ message: string; ad: Ad }> => {
  const { data } = await api.post<{ message: string; ad: Ad }>(`/ads/${id}/reject`, {
    reason,
    comment
  });
  return data;
};

export const requestChanges = async (
  id: string,
  reason: string,
  comment: string
): Promise<{ message: string; ad: Ad }> => {
  const { data } = await api.post<{ message: string; ad: Ad }>(`/ads/${id}/request-changes`, {
    reason,
    comment
  });
  return data;
};

export const getSummaryStats = async (period?: StatsPeriod): Promise<SummaryStats> => {
  const { data } = await api.get<SummaryStats>('/stats/summary', { params: { period } });
  return data;
};

export const getActivityChart = async (
  period?: StatsPeriod
): Promise<ActivityChartData[]> => {
  const { data } = await api.get<ActivityChartData[]>('/stats/chart/activity', {
    params: { period }
  });
  return data;
};

export const getDecisionsChart = async (
  period?: StatsPeriod
): Promise<DecisionsChartData> => {
  const { data } = await api.get<DecisionsChartData>('/stats/chart/decisions', {
    params: { period }
  });
  return data;
};

export const getCategoriesChart = async (
  period?: StatsPeriod
): Promise<CategoriesChartData> => {
  const { data } = await api.get<CategoriesChartData>('/stats/chart/categories', {
    params: { period }
  });
  return data;
};