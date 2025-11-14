import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Typography, Grid, Pagination } from '@mui/material';
import { getAds } from '../api/adsApi';
import AdCard from '../components/AdCard';
import AdsFilters from '../components/AdsFilters';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import { useDebounce } from '../hooks/useDebounce';
import type { AdStatus, SortBy, SortOrder } from '../types';
import { ITEMS_PER_PAGE } from '../constants';

export default function ListPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AdStatus[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading, error } = useQuery({
    queryKey: ['ads', debouncedSearch, status, categoryId, minPrice, maxPrice, sortBy, sortOrder, page],
    queryFn: () =>
      getAds({
        search: debouncedSearch || undefined,
        status: status.length > 0 ? status : undefined,
        categoryId: categoryId || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        sortBy,
        sortOrder,
        page,
        limit: ITEMS_PER_PAGE
      }),
    keepPreviousData: true
  });

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setStatus([]);
    setCategoryId('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  }, []);

  const handleFilterChange = useCallback((resetPage = true) => {
    if (resetPage) setPage(1);
  }, []);

  if (isLoading && !data) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <ErrorAlert
        title="Ошибка загрузки данных"
        message={error instanceof Error ? error.message : 'Не удалось загрузить данные'}
      />
    );
  }

  if (!data) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Нет данных</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Список объявлений
      </Typography>

      <AdsFilters
        search={search}
        status={status}
        categoryId={categoryId}
        minPrice={minPrice}
        maxPrice={maxPrice}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSearchChange={(value) => {
          setSearch(value);
          handleFilterChange();
        }}
        onStatusChange={(value) => {
          setStatus(value);
          handleFilterChange();
        }}
        onCategoryChange={(value) => {
          setCategoryId(value);
          handleFilterChange();
        }}
        onMinPriceChange={(value) => {
          setMinPrice(value);
          handleFilterChange();
        }}
        onMaxPriceChange={(value) => {
          setMaxPrice(value);
          handleFilterChange();
        }}
        onSortByChange={(value) => {
          setSortBy(value);
          handleFilterChange();
        }}
        onSortOrderChange={(value) => {
          setSortOrder(value);
          handleFilterChange();
        }}
        onReset={handleResetFilters}
      />

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Всего объявлений: {data.pagination.totalItems}
      </Typography>

      {data.ads.length === 0 ? (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="text.secondary">Объявления не найдены</Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {data.ads.map((ad) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={ad.id}>
                <AdCard ad={ad} />
              </Grid>
            ))}
          </Grid>

          {data.pagination.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination
                count={data.pagination.totalPages}
                page={data.pagination.currentPage}
                onChange={(_, value) => setPage(value)}
                color="primary"
                showFirstButton
                showLastButton
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
