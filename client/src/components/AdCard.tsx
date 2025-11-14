import { memo } from 'react';
import { Card, CardContent, Typography, Chip, CardActionArea, Box, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { Ad } from '../types';
import { getStatusLabel, getStatusColor, formatPrice, formatDate, generatePlaceholderImage } from '../utils';

interface AdCardProps {
  ad: Ad;
}

function AdCard({ ad }: AdCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/item/${ad.id}`);
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.src = generatePlaceholderImage(300, 200, 'Ошибка загрузки');
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardActionArea
        onClick={handleClick}
        sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      >
        <Box
          component="img"
          src={ad.images?.[0] || generatePlaceholderImage(300, 200, 'Нет изображения')}
          alt={ad.title}
          sx={{ width: '100%', height: 200, objectFit: 'cover' }}
          onError={handleImageError}
          loading="lazy"
        />
        <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Typography
            variant="h6"
            sx={{
              mb: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical'
            }}
          >
            {ad.title}
          </Typography>
          <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
            {formatPrice(ad.price)} ₽
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {ad.category}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {formatDate(ad.createdAt)}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 'auto' }}>
            <Chip label={getStatusLabel(ad.status)} color={getStatusColor(ad.status)} size="small" />
            {ad.priority === 'urgent' && <Chip label="Срочно" color="error" size="small" />}
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export default memo(AdCard);
