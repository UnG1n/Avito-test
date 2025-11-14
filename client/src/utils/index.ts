import { AdStatus } from '../types';

export const getStatusLabel = (status: AdStatus | string): string => {
  const labels: Record<string, string> = {
    pending: 'На модерации',
    approved: 'Одобрено',
    rejected: 'Отклонено',
    draft: 'На доработке'
  };
  return labels[status] || status;
};

export const getStatusColor = (
  status: AdStatus | string
): 'default' | 'primary' | 'success' | 'error' | 'warning' => {
  const colors: Record<string, 'default' | 'primary' | 'success' | 'error' | 'warning'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'error',
    draft: 'info'
  };
  return colors[status] || 'default';
};

export const getActionLabel = (action: string): string => {
  const labels: Record<string, string> = {
    approved: 'Одобрено',
    rejected: 'Отклонено',
    requestChanges: 'Вернуто на доработку'
  };
  return labels[action] || action;
};

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('ru-RU').format(price);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('ru-RU');
};

export const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('ru-RU');
};

export const generatePlaceholderImage = (width: number, height: number, text: string): string => {
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#e0e0e0"/>
      <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="#666" text-anchor="middle" dy=".3em">${text}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};

