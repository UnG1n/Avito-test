import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Система модерации объявлений
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            color="inherit"
            onClick={() => navigate("/list")}
            variant={location.pathname === "/list" ? "outlined" : "text"}
          >
            Список объявлений
          </Button>
          <Button
            color="inherit"
            onClick={() => navigate("/stats")}
            variant={location.pathname === "/stats" ? "outlined" : "text"}
          >
            Статистика
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

