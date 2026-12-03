import {
  AppBar,
  Avatar,
  Box,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import LocalLaundryServiceIcon from '@mui/icons-material/LocalLaundryService';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';

export default function Header({
  customers,
  currentId,
  month,
  onSelectCustomer,
  onChangeMonth,
  mode,
  onToggleMode,
}) {
  const dark = mode === 'dark';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: (t) => alpha(t.palette.background.default, 0.88),
        backdropFilter: 'blur(16px)',
      }}
    >
      <Toolbar
        sx={{
          width: '100%',
          maxWidth: 'lg',
          mx: 'auto',
          px: { xs: 1.5, sm: 3 },
          py: { xs: 1, sm: 1.5 },
          gap: { xs: 1, sm: 2 },
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <Avatar
          variant="rounded"
          sx={{
            width: 44,
            height: 44,
            borderRadius: 3,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          }}
        >
          <LocalLaundryServiceIcon />
        </Avatar>

        <Box sx={{ mr: 'auto', minWidth: 0 }}>
          <Typography variant="h6" sx={{ lineHeight: 1.1 }}>
            PressKart
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: { xs: 'none', sm: 'block' },
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              fontWeight: 700,
            }}
          >
            Laundry &amp; ironing register
          </Typography>
        </Box>

        <Tooltip title={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
          <IconButton onClick={onToggleMode} aria-label="Toggle colour theme">
            {dark ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Tooltip>

        <Stack
          direction="row"
          spacing={1}
          sx={{ width: { xs: '100%', sm: 'auto' }, alignItems: 'center' }}
        >
          <FormControl
            size="small"
            sx={{ minWidth: 0, flex: { xs: 1, sm: 'none' }, width: { sm: 230 } }}
          >
            <InputLabel id="customer-select-label">Customer</InputLabel>
            <Select
              labelId="customer-select-label"
              label="Customer"
              value={currentId || ''}
              onChange={(e) => onSelectCustomer(e.target.value)}
            >
              {customers.length ? (
                customers.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))
              ) : (
                <MenuItem value="" disabled>
                  No customer yet
                </MenuItem>
              )}
            </Select>
          </FormControl>

          <TextField
            type="month"
            label="Month"
            value={month}
            onChange={(e) => onChangeMonth(e.target.value)}
            sx={{ width: { xs: 145, sm: 175 }, flex: 'none' }}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
