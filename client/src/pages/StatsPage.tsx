import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Card,
  Typography,
  Box,
  Grid,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack
} from "@mui/material";
import {
  getSummaryStats,
  getActivityChart,
  getDecisionsChart,
  getCategoriesChart
} from '../api/adsApi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import type { StatsPeriod } from '../types';
import { PERIOD_OPTIONS } from '../constants';

// Простые графики без внешних библиотек
const BarChart = ({ data }: { data: Array<{ date: string; approved: number; rejected: number; requestChanges: number }> }) => {
  const maxValue = Math.max(...data.flatMap(d => [d.approved, d.rejected, d.requestChanges]));
  
  return (
    <Box sx={{ mt: 2 }}>
      {data.map((item, idx) => (
        <Box key={idx} sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>
            {new Date(item.date).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })}
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'flex-end', height: 100 }}>
            <Box
              sx={{
                flex: 1,
                bgcolor: 'success.main',
                height: `${(item.approved / maxValue) * 100}%`,
                minHeight: item.approved > 0 ? 5 : 0,
                borderRadius: '4px 4px 0 0'
              }}
              title={`Одобрено: ${item.approved}`}
            />
            <Box
              sx={{
                flex: 1,
                bgcolor: 'error.main',
                height: `${(item.rejected / maxValue) * 100}%`,
                minHeight: item.rejected > 0 ? 5 : 0,
                borderRadius: '4px 4px 0 0'
              }}
              title={`Отклонено: ${item.rejected}`}
            />
            <Box
              sx={{
                flex: 1,
                bgcolor: 'warning.main',
                height: `${(item.requestChanges / maxValue) * 100}%`,
                minHeight: item.requestChanges > 0 ? 5 : 0,
                borderRadius: '4px 4px 0 0'
              }}
              title={`На доработке: ${item.requestChanges}`}
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
            <Typography variant="caption" sx={{ flex: 1, textAlign: 'center' }}>{item.approved}</Typography>
            <Typography variant="caption" sx={{ flex: 1, textAlign: 'center' }}>{item.rejected}</Typography>
            <Typography variant="caption" sx={{ flex: 1, textAlign: 'center' }}>{item.requestChanges}</Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
};

const PieChart = ({ data }: { data: { approved: number; rejected: number; requestChanges: number } }) => {
  // Данные уже в процентах
  const approvedPercent = data.approved || 0;
  const rejectedPercent = data.rejected || 0;
  const requestChangesPercent = data.requestChanges || 0;
  const total = approvedPercent + rejectedPercent + requestChangesPercent;
  
  if (total === 0) return <Typography>Нет данных</Typography>;

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 20, height: 20, bgcolor: 'success.main', borderRadius: 1 }} />
          <Typography>Одобрено: {approvedPercent.toFixed(1)}%</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 20, height: 20, bgcolor: 'error.main', borderRadius: 1 }} />
          <Typography>Отклонено: {rejectedPercent.toFixed(1)}%</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 20, height: 20, bgcolor: 'warning.main', borderRadius: 1 }} />
          <Typography>На доработке: {requestChangesPercent.toFixed(1)}%</Typography>
        </Box>
      </Box>
      <Box
        sx={{
          width: 200,
          height: 200,
          borderRadius: '50%',
          background: `conic-gradient(
            #4caf50 0% ${approvedPercent}%,
            #f44336 ${approvedPercent}% ${approvedPercent + rejectedPercent}%,
            #ff9800 ${approvedPercent + rejectedPercent}% 100%
          )`,
          mt: 2,
          mx: 'auto'
        }}
      />
    </Box>
  );
};

const CategoriesChart = ({ data }: { data: Record<string, number> }) => {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const maxValue = Math.max(...entries.map(([, value]) => value));

  return (
    <Box sx={{ mt: 2 }}>
      {entries.map(([category, value]) => (
        <Box key={category} sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2">{category}</Typography>
            <Typography variant="body2" fontWeight="bold">{value}</Typography>
          </Box>
          <Box
            sx={{
              width: '100%',
              height: 24,
              bgcolor: 'grey.200',
              borderRadius: 1,
              overflow: 'hidden'
            }}
          >
            <Box
              sx={{
                width: `${(value / maxValue) * 100}%`,
                height: '100%',
                bgcolor: 'primary.main',
                transition: 'width 0.3s'
              }}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default function StatsPage() {
  const [period, setPeriod] = useState<StatsPeriod>('week');

  const { data: summary, isLoading: summaryLoading, error: summaryError } = useQuery({
    queryKey: ["stats", "summary", period],
    queryFn: () => getSummaryStats(period)
  });

  const { data: activityData, isLoading: activityLoading, error: activityError } = useQuery({
    queryKey: ["stats", "activity", period],
    queryFn: () => getActivityChart(period)
  });

  const { data: decisionsData, isLoading: decisionsLoading, error: decisionsError } = useQuery({
    queryKey: ["stats", "decisions", period],
    queryFn: () => getDecisionsChart(period)
  });

  const { data: categoriesData, isLoading: categoriesLoading, error: categoriesError } = useQuery({
    queryKey: ["stats", "categories", period],
    queryFn: () => getCategoriesChart(period)
  });

  const isLoading = summaryLoading || activityLoading || decisionsLoading || categoriesLoading;
  const hasError = summaryError || activityError || decisionsError || categoriesError;

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Статистика модератора</Typography>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Период</InputLabel>
          <Select
            value={period}
            onChange={(e) => setPeriod(e.target.value as StatsPeriod)}
            label="Период"
          >
            {PERIOD_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {isLoading ? (
        <LoadingSpinner />
      ) : hasError ? (
        <ErrorAlert
          title="Ошибка загрузки статистики"
          message="Не удалось загрузить данные статистики"
        />
      ) : (
        <>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ p: 2 }}>
                <Typography variant="h6" color="text.secondary">
                  Всего проверено
                </Typography>
                <Typography variant="h4" sx={{ mt: 1 }}>
                  {summary?.totalReviewed || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Сегодня: {summary?.totalReviewedToday || 0}
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ p: 2 }}>
                <Typography variant="h6" color="text.secondary">
                  Процент одобренных
                </Typography>
                <Typography variant="h4" color="success.main" sx={{ mt: 1 }}>
                  {(summary?.approvedPercentage || 0).toFixed(1)}%
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ p: 2 }}>
                <Typography variant="h6" color="text.secondary">
                  Процент отклонённых
                </Typography>
                <Typography variant="h4" color="error.main" sx={{ mt: 1 }}>
                  {(summary?.rejectedPercentage || 0).toFixed(1)}%
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ p: 2 }}>
                <Typography variant="h6" color="text.secondary">
                  Среднее время проверки
                </Typography>
                <Typography variant="h4" sx={{ mt: 1 }}>
                  {summary?.averageReviewTime || 0} сек
                </Typography>
              </Card>
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  График активности по дням
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: 'success.main' }} />
                    <Typography variant="caption">Одобрено</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: 'error.main' }} />
                    <Typography variant="caption">Отклонено</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: 'warning.main' }} />
                    <Typography variant="caption">На доработке</Typography>
                  </Box>
                </Box>
                {activityData && activityData.length > 0 ? (
                  <BarChart data={activityData} />
                ) : (
                  <Typography color="text.secondary">Нет данных</Typography>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Распределение решений
                </Typography>
                {decisionsData ? (
                  <PieChart data={decisionsData} />
                ) : (
                  <Typography color="text.secondary">Нет данных</Typography>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  График по категориям проверенных объявлений
                </Typography>
                {categoriesData && Object.keys(categoriesData).length > 0 ? (
                  <CategoriesChart data={categoriesData} />
                ) : (
                  <Typography color="text.secondary">Нет данных</Typography>
                )}
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}
