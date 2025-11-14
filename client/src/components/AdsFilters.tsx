import { memo } from 'react';
import {
  TextField,
  Select,
  MenuItem,
  Button,
  Box,
  Paper,
  Grid,
  FormControl,
  InputLabel,
  Chip
} from '@mui/material';
import type { AdStatus, SortBy, SortOrder } from '../types';
import { CATEGORIES, STATUS_OPTIONS, SORT_OPTIONS } from '../constants';

interface AdsFiltersProps {
  search: string;
  status: AdStatus[];
  categoryId: string;
  minPrice: string;
  maxPrice: string;
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: AdStatus[]) => void;
  onCategoryChange: (value: string) => void;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onSortByChange: (value: SortBy) => void;
  onSortOrderChange: (value: SortOrder) => void;
  onReset: () => void;
}

function AdsFilters({
  search,
  status,
  categoryId,
  minPrice,
  maxPrice,
  sortBy,
  sortOrder,
  onSearchChange,
  onStatusChange,
  onCategoryChange,
  onMinPriceChange,
  onMaxPriceChange,
  onSortByChange,
  onSortOrderChange,
  onReset
}: AdsFiltersProps) {
  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="Поиск по названию"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl fullWidth>
            <InputLabel>Статус</InputLabel>
            <Select
              multiple
              value={status}
              onChange={(e) => onStatusChange(e.target.value as AdStatus[])}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {(selected as AdStatus[]).map((value) => (
                    <Chip
                      key={value}
                      label={STATUS_OPTIONS.find((opt) => opt.value === value)?.label}
                      size="small"
                    />
                  ))}
                </Box>
              )}
            >
              {STATUS_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl fullWidth>
            <InputLabel>Категория</InputLabel>
            <Select value={categoryId} onChange={(e) => onCategoryChange(e.target.value)}>
              <MenuItem value="">Все категории</MenuItem>
              {CATEGORIES.map((cat, idx) => (
                <MenuItem key={idx} value={idx.toString()}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <TextField
            fullWidth
            label="Мин. цена"
            type="number"
            value={minPrice}
            onChange={(e) => onMinPriceChange(e.target.value)}
          />
        </Grid>

        <Grid item xs={12} md={2}>
          <TextField
            fullWidth
            label="Макс. цена"
            type="number"
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(e.target.value)}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>Сортировка</InputLabel>
            <Select value={sortBy} onChange={(e) => onSortByChange(e.target.value as SortBy)}>
              {SORT_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl fullWidth>
            <InputLabel>Порядок</InputLabel>
            <Select value={sortOrder} onChange={(e) => onSortOrderChange(e.target.value as SortOrder)}>
              <MenuItem value="desc">По убыванию</MenuItem>
              <MenuItem value="asc">По возрастанию</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={7}>
          <Button variant="outlined" onClick={onReset}>
            Сбросить все фильтры
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
}

export default memo(AdsFilters);

