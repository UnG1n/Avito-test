export const CATEGORIES = [
  'Электроника',
  'Недвижимость',
  'Транспорт',
  'Работа',
  'Услуги',
  'Животные',
  'Мода',
  'Детское'
] as const;

export const REJECTION_REASONS = [
  'Запрещённый товар',
  'Неверная категория',
  'Некорректное описание',
  'Проблемы с фото',
  'Подозрение на мошенничество',
  'Другое'
] as const;

export const STATUS_OPTIONS = [
  { value: 'pending', label: 'На модерации' },
  { value: 'approved', label: 'Одобрено' },
  { value: 'rejected', label: 'Отклонено' }
] as const;

export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'По дате' },
  { value: 'price', label: 'По цене' },
  { value: 'priority', label: 'По приоритету' }
] as const;

export const PERIOD_OPTIONS = [
  { value: 'today', label: 'Сегодня' },
  { value: 'week', label: 'Последние 7 дней' },
  { value: 'month', label: 'Последние 30 дней' }
] as const;

export const ITEMS_PER_PAGE = 10;

