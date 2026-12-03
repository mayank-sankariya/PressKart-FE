import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import { S } from '../constants/services.js';
import { dayAmt, fmtD, monthDays, todayInMonth, totals } from '../utils/calculations.js';

export default function DailyEntryTab({ customer, month, entries, onOpenDay }) {
  const t = totals(customer, month, entries);
  const days = monthDays(month);
  const avg = t.days.length ? Math.round(t.amt / t.days.length) : 0;

  return (
    <>
      <Card
        elevation={0}
        sx={{
          mb: 2.5,
          color: '#fff',
          border: 0,
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.mode === 'dark' ? '#101d30' : '#17263f'} 0%, ${
              theme.palette.mode === 'dark' ? '#0d1826' : '#27405f'
            } 100%)`,
          boxShadow: '0 18px 40px -24px rgba(8,20,38,0.9)',
        }}
      >
        <CardContent sx={{ p: { xs: 2, sm: 3 }, '&:last-child': { pb: { xs: 2, sm: 3 } } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
            <Box>
              <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.66)' }}>
                This month
              </Typography>
              <Typography sx={{ mt: 0.25, fontWeight: 700 }}>{customer.name}</Typography>
            </Box>
            <Chip
              size="small"
              label="Live register"
              sx={{
                bgcolor: 'rgba(255,255,255,0.12)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.18)',
              }}
            />
          </Stack>

          <Typography
            component="div"
            sx={{
              mt: 1.5,
              fontSize: { xs: 34, sm: 42 },
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            Rs. {t.amt}
          </Typography>
          <Typography sx={{ mt: 0.5, color: 'rgba(255,255,255,0.7)' }}>
            {t.qty} clothes across {t.days.length} working days
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 1.25,
              mt: 2.5,
            }}
          >
            {[
              ['Clothes', t.qty],
              ['Days', t.days.length],
              ['Avg / day', `Rs. ${avg}`],
            ].map(([label, value]) => (
              <Box
                key={label}
                sx={{
                  p: 1.4,
                  borderRadius: 2.5,
                  bgcolor: 'rgba(255,255,255,0.09)',
                  border: '1px solid rgba(255,255,255,0.14)',
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    fontWeight: 700,
                    color: 'rgba(255,255,255,0.66)',
                  }}
                >
                  {label}
                </Typography>
                <Typography sx={{ fontWeight: 800, fontSize: { xs: 16, sm: 19 } }}>
                  {value}
                </Typography>
              </Box>
            ))}
          </Box>

          <Button
            fullWidth
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => onOpenDay(todayInMonth(month))}
            sx={{
              mt: 2.5,
              bgcolor: '#f8f5ee',
              color: '#17263f',
              '&:hover': { bgcolor: '#ffffff' },
            }}
          >
            Add work for today
          </Button>
        </CardContent>
      </Card>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="overline" color="text.secondary">
          Daily work
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Tap a day to edit
        </Typography>
      </Stack>

      <Card variant="outlined" sx={{ overflow: 'hidden' }}>
        <List disablePadding>
          {days.map((d, index) => {
            const e = entries[d];
            const has = Boolean(e && S.some((s) => +e[s[0]] > 0));
            const items = has
              ? S.filter((s) => +e[s[0]] > 0)
                  .map((s) => `${s[1]} ${e[s[0]]}`)
                  .join(', ')
              : 'No work recorded';

            return (
              <ListItemButton
                key={d}
                onClick={() => onOpenDay(d)}
                divider={index < days.length - 1}
                sx={{
                  py: 1.4,
                  px: { xs: 1.5, sm: 2 },
                  bgcolor: has
                    ? (theme) =>
                        alpha(
                          theme.palette.primary.main,
                          theme.palette.mode === 'dark' ? 0.14 : 0.06
                        )
                    : 'transparent',
                }}
              >
                <ListItemText
                  disableTypography
                  primary={
                    <Typography sx={{ fontWeight: 700, fontSize: { xs: 14, sm: 15 } }}>
                      {fmtD(d)}
                    </Typography>
                  }
                  secondary={
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      noWrap
                      sx={{ fontSize: { xs: 12, sm: 13 } }}
                    >
                      {items}
                    </Typography>
                  }
                />
                {has ? (
                  <Typography
                    sx={{ ml: 1.5, fontWeight: 800, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                  >
                    Rs. {dayAmt(customer, e, entries, d)}
                  </Typography>
                ) : (
                  <Typography sx={{ ml: 1.5, color: 'text.disabled', fontSize: 20 }}>+</Typography>
                )}
              </ListItemButton>
            );
          })}
        </List>
      </Card>
    </>
  );
}
