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
import AddIcon from '@mui/icons-material/Add';
import { fmtF, monthLabel, paidFor } from '../utils/calculations.js';

function statusChip(due, billed, paid) {
  if (due <= 0 && billed > 0) return { color: 'success', label: 'Paid' };
  if (paid > 0) return { color: 'warning', label: `Due ${due}` };
  return { color: 'error', label: `Due ${due}` };
}

export default function PaymentsTab({
  customer,
  pay,
  inv,
  months = [],
  billedByMonth = {},
  onOpenPay,
}) {
  const mine = pay
    .filter((p) => p.cid === customer.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  const billed = Object.values(billedByMonth).reduce((a, b) => a + (Number(b) || 0), 0);
  const got = mine.reduce((a, p) => a + p.amt, 0);
  const bal = billed - got;
  const last = mine[0];

  const statusLabel = bal > 0 ? 'Payment due' : bal < 0 ? 'Advance' : 'Settled';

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
                Account
              </Typography>
              <Typography sx={{ mt: 0.25, fontWeight: 700 }}>{customer.name}</Typography>
            </Box>
            <Chip
              size="small"
              label={statusLabel}
              sx={{
                bgcolor:
                  bal > 0
                    ? 'rgba(255,170,80,0.2)'
                    : bal < 0
                      ? 'rgba(120,190,255,0.2)'
                      : 'rgba(120,230,180,0.2)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            />
          </Stack>

          <Typography
            component="div"
            sx={{
              mt: 1.5,
              fontSize: { xs: 30, sm: 38 },
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {bal > 0 ? `Rs. ${bal}` : bal < 0 ? `Advance Rs. ${-bal}` : 'All settled'}
          </Typography>
          <Typography sx={{ mt: 0.5, color: 'rgba(255,255,255,0.7)' }}>
            {bal > 0
              ? 'Outstanding balance'
              : bal < 0
                ? 'Credit available with the shop'
                : 'No balance pending'}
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
              ['Billed', `Rs. ${billed}`],
              ['Received', `Rs. ${got}`],
              ['Balance', `Rs. ${bal}`],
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
                <Typography sx={{ fontWeight: 800, fontSize: { xs: 15, sm: 19 } }}>
                  {value}
                </Typography>
              </Box>
            ))}
          </Box>

          <Button
            fullWidth
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => onOpenPay(null)}
            sx={{
              mt: 2.5,
              bgcolor: '#f8f5ee',
              color: '#17263f',
              '&:hover': { bgcolor: '#ffffff' },
            }}
          >
            Record payment
          </Button>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
          <Typography variant="overline" color="text.secondary">
            Last payment
          </Typography>
          {last ? (
            <>
              <Typography sx={{ mt: 0.5, fontWeight: 700 }}>
                Rs. {last.amt} by {last.mode}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {fmtF(last.date)}
              </Typography>
            </>
          ) : (
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              No payment received yet
            </Typography>
          )}
        </CardContent>
      </Card>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="overline" color="text.secondary">
          Month-wise invoices
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {months.length ? `${months.length} months` : 'No activity'}
        </Typography>
      </Stack>

      <Card variant="outlined" sx={{ mb: 2.5, overflow: 'hidden' }}>
        {months.length ? (
          <List disablePadding>
            {months.map((mo, index) => {
              const b = Number(billedByMonth[mo]) || 0;
              const pd = paidFor(customer, mo, pay);
              const due = b - pd;
              const invNo = inv[`${customer.id}|${mo}`];
              const chip = statusChip(due, b, pd);

              return (
                <ListItemButton
                  key={mo}
                  onClick={() => onOpenPay(null, mo)}
                  divider={index < months.length - 1}
                  sx={{ py: 1.4, px: { xs: 1.5, sm: 2 } }}
                >
                  <ListItemText
                    disableTypography
                    primary={<Typography sx={{ fontWeight: 700 }}>{monthLabel(mo)}</Typography>}
                    secondary={
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {invNo || 'Invoice not made yet'}
                      </Typography>
                    }
                  />
                  <Stack alignItems="flex-end" spacing={0.4} sx={{ ml: 1.5 }}>
                    <Typography sx={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                      Rs. {b}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Paid {pd}
                    </Typography>
                    <Chip size="small" color={chip.color} label={chip.label} />
                  </Stack>
                </ListItemButton>
              );
            })}
          </List>
        ) : (
          <Typography color="text.secondary" sx={{ p: 3 }}>
            No work recorded yet
          </Typography>
        )}
      </Card>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="overline" color="text.secondary">
          Payment history
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {mine.length ? `${mine.length} records` : ''}
        </Typography>
      </Stack>

      <Card variant="outlined" sx={{ overflow: 'hidden' }}>
        {mine.length ? (
          <List disablePadding>
            {mine.map((p, index) => (
              <ListItemButton
                key={p.id}
                onClick={() => onOpenPay(p.id)}
                divider={index < mine.length - 1}
                sx={{ py: 1.4, px: { xs: 1.5, sm: 2 } }}
              >
                <ListItemText
                  disableTypography
                  primary={<Typography sx={{ fontWeight: 700 }}>{fmtF(p.date)}</Typography>}
                  secondary={
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {p.mode}
                      {p.mo ? ` · ${monthLabel(p.mo)}` : ' · On account'}
                      {p.note ? ` · ${p.note}` : ''}
                    </Typography>
                  }
                />
                <Typography
                  sx={{
                    ml: 1.5,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  Rs. {p.amt}
                </Typography>
              </ListItemButton>
            ))}
          </List>
        ) : (
          <Typography color="text.secondary" sx={{ p: 3 }}>
            No payments recorded
          </Typography>
        )}
      </Card>
    </>
  );
}
