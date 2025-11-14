import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  TextField,
  Chip,
  Typography,
  Box,
  Paper,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Stack,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { getAd, approveAd, rejectAd, requestChanges, getAds } from '../api/adsApi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import { getStatusLabel, getStatusColor, getActionLabel, formatPrice, formatDate, formatDateTime, generatePlaceholderImage } from '../utils';
import { REJECTION_REASONS } from '../constants';

export default function ItemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [customReason, setCustomReason] = useState("");

  const adId = id!;

  const { data, isLoading, error } = useQuery({
    queryKey: ['ad', adId],
    queryFn: () => getAd(adId),
    enabled: !!adId
  });

  // Получаем список всех объявлений для навигации
  const { data: adsData } = useQuery({
    queryKey: ['ads', 'all'],
    queryFn: () => getAds({ limit: 1000 })
  });

  const { prevAd, nextAd } = useMemo(() => {
    if (!adsData?.ads || !adId) return { prevAd: null, nextAd: null };
    
    const currentAdId = parseInt(adId);
    const currentIndex = adsData.ads.findIndex((ad) => ad.id === currentAdId);
    
    return {
      prevAd: currentIndex > 0 ? adsData.ads[currentIndex - 1] : null,
      nextAd: currentIndex < adsData.ads.length - 1 ? adsData.ads[currentIndex + 1] : null
    };
  }, [adsData, adId]);

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['ad', adId] });
    queryClient.invalidateQueries({ queryKey: ['ads'] });
    queryClient.invalidateQueries({ queryKey: ['stats'] });
  };

  const resetForm = () => {
    setReason('');
    setComment('');
    setCustomReason('');
  };

  const approve = useMutation({
    mutationFn: () => approveAd(adId),
    onSuccess: invalidateQueries
  });

  const reject = useMutation({
    mutationFn: () => {
      const finalReason = reason === 'Другое' ? customReason : reason;
      return rejectAd(adId, finalReason, comment);
    },
    onSuccess: () => {
      invalidateQueries();
      setRejectDialogOpen(false);
      resetForm();
    }
  });

  const request = useMutation({
    mutationFn: () => {
      const finalReason = reason === 'Другое' ? customReason : reason;
      return requestChanges(adId, finalReason, comment);
    },
    onSuccess: () => {
      invalidateQueries();
      setRequestDialogOpen(false);
      resetForm();
    }
  });

  const handleReject = () => {
    if (!reason || (reason === 'Другое' && !customReason)) return;
    reject.mutate();
  };

  const handleRequest = () => {
    if (!reason || (reason === 'Другое' && !customReason)) return;
    request.mutate();
  };

  const isReasonValid = reason && (reason !== 'Другое' || customReason);

  if (isLoading) return <LoadingSpinner />;
  
  if (error) {
    return (
      <ErrorAlert
        title="Ошибка загрузки объявления"
        message={error instanceof Error ? error.message : 'Не удалось загрузить объявление'}
        action={{
          label: 'Вернуться к списку',
          onClick: () => navigate('/list')
        }}
      />
    );
  }
  
  if (!data) return <Box sx={{ p: 3 }}><Typography>Нет данных</Typography></Box>;

  const { images, title, description, seller, status, price, category, createdAt, characteristics, moderationHistory } = data;

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" spacing={2} sx={{ mb: 3 }} alignItems="center">
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/list")}>
          Назад к списку
        </Button>
        {prevAd && (
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/item/${prevAd.id}`)}
          >
            Предыдущее
          </Button>
        )}
        {nextAd && (
          <Button
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate(`/item/${nextAd.id}`)}
          >
            Следующее
          </Button>
        )}
      </Stack>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h4">{title}</Typography>
              <Chip label={getStatusLabel(status)} color={getStatusColor(status)} />
            </Stack>

            <Typography variant="h5" color="primary" sx={{ mb: 2 }}>
              {formatPrice(price)} ₽
            </Typography>

            <Typography variant="body1" sx={{ mb: 3 }}>
              {description}
            </Typography>

            <Typography variant="h6" sx={{ mb: 2 }}>Галерея изображений</Typography>
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
              {images.map((url: string, idx: number) => (
                <Box
                  key={idx}
                  component="img"
                  src={url}
                  alt={`${title} - изображение ${idx + 1}`}
                  sx={{ width: 200, height: 150, objectFit: "cover", borderRadius: 1 }}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = generatePlaceholderImage(200, 150, `Изображение ${idx + 1}`);
                  }}
                />
              ))}
            </Box>

            <Typography variant="h6" sx={{ mb: 2 }}>Характеристики</Typography>
            <Table>
              <TableBody>
                {Object.entries(characteristics).map(([key, val]) => (
                  <TableRow key={key}>
                    <TableCell><strong>{key}</strong></TableCell>
                    <TableCell>{String(val)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Информация о продавце</Typography>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell><strong>Имя</strong></TableCell>
                  <TableCell>{seller.name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><strong>Рейтинг</strong></TableCell>
                  <TableCell>{seller.rating}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><strong>Всего объявлений</strong></TableCell>
                  <TableCell>{seller.totalAds}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><strong>Дата регистрации</strong></TableCell>
                  <TableCell>{formatDate(seller.registeredAt)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Панель действий модератора</Typography>
            <Stack spacing={2}>
              <Button
                variant="contained"
                color="success"
                fullWidth
                onClick={() => approve.mutate()}
                disabled={approve.isPending}
              >
                Одобрить
              </Button>
              <Button
                variant="contained"
                color="error"
                fullWidth
                onClick={() => setRejectDialogOpen(true)}
                disabled={reject.isPending}
              >
                Отклонить
              </Button>
              <Button
                variant="contained"
                color="warning"
                fullWidth
                onClick={() => setRequestDialogOpen(true)}
                disabled={request.isPending}
              >
                Вернуть на доработку
              </Button>
            </Stack>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>История модерации</Typography>
            {moderationHistory.length === 0 ? (
              <Typography color="text.secondary">История модерации пуста</Typography>
            ) : (
              <Stack spacing={2}>
                {moderationHistory.map((entry: any) => (
                  <Box key={entry.id} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle2">
                      {getActionLabel(entry.action)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Модератор: {entry.moderatorName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatDateTime(entry.timestamp)}
                    </Typography>
                    {entry.reason && (
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        <strong>Причина:</strong> {entry.reason}
                      </Typography>
                    )}
                    {entry.comment && (
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        <strong>Комментарий:</strong> {entry.comment}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Диалог отклонения */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Отклонить объявление</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Причина отклонения *</InputLabel>
              <Select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                label="Причина отклонения *"
              >
                {REJECTION_REASONS.map((r) => (
                  <MenuItem key={r} value={r}>
                    {r}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {reason === 'Другое' && (
              <TextField
                fullWidth
                label="Укажите причину *"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                required
              />
            )}
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Комментарий"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            {!isReasonValid && (
              <Alert severity="warning">Необходимо указать причину отклонения</Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)}>Отмена</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleReject}
            disabled={!isReasonValid || reject.isPending}
          >
            Отклонить
          </Button>
        </DialogActions>
      </Dialog>

      {/* Диалог возврата на доработку */}
      <Dialog open={requestDialogOpen} onClose={() => setRequestDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Вернуть на доработку</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Причина *</InputLabel>
              <Select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                label="Причина *"
              >
                {REJECTION_REASONS.map((r) => (
                  <MenuItem key={r} value={r}>
                    {r}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {reason === 'Другое' && (
              <TextField
                fullWidth
                label="Укажите причину *"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                required
              />
            )}
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Комментарий"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            {!isReasonValid && <Alert severity="warning">Необходимо указать причину</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRequestDialogOpen(false)}>Отмена</Button>
          <Button
            variant="contained"
            color="warning"
            onClick={handleRequest}
            disabled={!isReasonValid || request.isPending}
          >
            Вернуть на доработку
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
