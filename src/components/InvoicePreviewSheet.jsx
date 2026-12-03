import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import ShareIcon from '@mui/icons-material/Share';
import { S } from '../constants/services.js';
import {
  custLines,
  dayN,
  monthDays,
  monthLabel,
  previewInvNo,
  rt,
  totals,
} from '../utils/calculations.js';

const thSx = {
  color: '#ffffff',
  borderColor: 'rgba(255,255,255,0.25)',
  px: 0.75,
  py: 0.75,
  fontSize: { xs: 9, sm: 11 },
  textAlign: 'center',
  whiteSpace: 'nowrap',
};

const tdSx = {
  color: '#101827',
  borderColor: '#c9c2b4',
  px: 0.75,
  py: 0.65,
  fontSize: { xs: 10, sm: 12 },
  textAlign: 'center',
  whiteSpace: 'nowrap',
};

export default function InvoicePreviewSheet({
  customer,
  shop,
  month,
  entries,
  inv,
  fy,
  message,
  onClose,
  onSharePdf,
  onSavePdf,
}) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const t = totals(customer, month, entries);
  const invNo = previewInvNo(customer, month, inv, fy);
  const days = monthDays(month);
  const sh = [shop.name, shop.phone ? `Phone: ${shop.phone}` : ''].filter(Boolean).join(' | ');
  const now = new Date();

  return (
    <Dialog open onClose={onClose} fullScreen={fullScreen} fullWidth maxWidth="lg" scroll="paper">
      <DialogTitle
        sx={{
          p: { xs: 1, sm: 1.5 },
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexWrap: 'wrap',
        }}
      >
        <IconButton aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
        <Typography
          variant="h6"
          component="div"
          sx={{ flex: 1, minWidth: { xs: 90, sm: 160 }, fontSize: { xs: 16, sm: 20 } }}
        >
          Invoice preview
        </Typography>
        <Button
          variant="contained"
          startIcon={<ShareIcon />}
          onClick={onSharePdf}
          size={fullScreen ? 'small' : 'medium'}
        >
          Send PDF
        </Button>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={onSavePdf}
          size={fullScreen ? 'small' : 'medium'}
        >
          Save
        </Button>
      </DialogTitle>

      <DialogContent
        sx={{
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0d1724' : '#e9e4d9'),
          p: { xs: 1, sm: 2.5 },
        }}
      >
        {message ? (
          <Alert severity="info" sx={{ mb: 2, maxWidth: 1000, mx: 'auto' }}>
            {message}
          </Alert>
        ) : null}

        <Paper
          elevation={2}
          sx={{
            maxWidth: 1000,
            mx: 'auto',
            p: { xs: 1.5, sm: 3 },
            bgcolor: '#ffffff',
            color: '#101827',
            borderRadius: 2,
          }}
        >
          <Typography
            variant="h5"
            align="center"
            sx={{
              fontFamily: '"Fraunces", Georgia, serif',
              fontWeight: 700,
              color: '#101827',
              fontSize: { xs: 18, sm: 24 },
            }}
          >
            Iron &amp; Laundry Charges Invoice
          </Typography>
          {sh ? (
            <Typography
              align="center"
              variant="body2"
              sx={{ mt: 0.5, color: '#4a5364', fontSize: { xs: 11, sm: 13 } }}
            >
              {sh}
            </Typography>
          ) : null}

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'flex-start' }}
            spacing={1}
            sx={{ mt: 2 }}
          >
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: { xs: 12, sm: 14 }, color: '#101827' }}>
                Bill to: {customer.name}
              </Typography>
              {custLines(customer).map((line, i) => (
                <Typography
                  key={i}
                  variant="body2"
                  sx={{ color: '#4a5364', fontSize: { xs: 11, sm: 12 } }}
                >
                  {line}
                </Typography>
              ))}
            </Box>
            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <Typography variant="body2" sx={{ color: '#101827', fontSize: { xs: 11, sm: 13 } }}>
                Invoice No: {invNo}
              </Typography>
              <Typography variant="body2" sx={{ color: '#101827', fontSize: { xs: 11, sm: 13 } }}>
                Date: {now.toLocaleDateString('en-IN')}
              </Typography>
              <Typography variant="body2" sx={{ color: '#101827', fontSize: { xs: 11, sm: 13 } }}>
                Period: {monthLabel(month)}
              </Typography>
            </Box>
          </Stack>

          <Typography
            align="center"
            sx={{ mt: 2.5, mb: 0.75, fontWeight: 700, fontSize: { xs: 12, sm: 14 }, color: '#101827' }}
          >
            Number of Cloth &amp; Rate Per Cloth Summary
          </Typography>

          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 920 }}>
              <TableHead>
                <TableRow>
                  <TableCell rowSpan={2} sx={{ ...thSx, bgcolor: '#000000' }}>
                    Sr. No.
                  </TableCell>
                  <TableCell rowSpan={2} sx={{ ...thSx, bgcolor: '#000000' }}>
                    Date
                  </TableCell>
                  <TableCell rowSpan={2} sx={{ ...thSx, bgcolor: '#000000' }}>
                    Day
                  </TableCell>
                  <TableCell colSpan={6} sx={{ ...thSx, bgcolor: '#1d3557', fontWeight: 700 }}>
                    Number of Clothes
                  </TableCell>
                  <TableCell colSpan={5} sx={{ ...thSx, bgcolor: '#be7814', fontWeight: 700 }}>
                    Rate Per Cloth (Rs.)
                  </TableCell>
                  <TableCell colSpan={6} sx={{ ...thSx, bgcolor: '#2d7a5f', fontWeight: 700 }}>
                    Total Rs.
                  </TableCell>
                </TableRow>
                <TableRow>
                  {S.map((s) => (
                    <TableCell key={`qc_${s[0]}`} sx={{ ...thSx, bgcolor: '#1d3557' }}>
                      {s[1]}
                    </TableCell>
                  ))}
                  <TableCell sx={{ ...thSx, bgcolor: '#1d3557' }}>Total</TableCell>
                  {S.map((s) => (
                    <TableCell key={`rc_${s[0]}`} sx={{ ...thSx, bgcolor: '#be7814' }}>
                      {s[1]}
                    </TableCell>
                  ))}
                  {S.map((s) => (
                    <TableCell key={`ac_${s[0]}`} sx={{ ...thSx, bgcolor: '#2d7a5f' }}>
                      {s[1]}
                    </TableCell>
                  ))}
                  <TableCell sx={{ ...thSx, bgcolor: '#2d7a5f' }}>Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {days.length ? (
                  days.map((x, ix) => {
                    const e = entries[x];
                    const q = S.map((s) => (e ? +e[s[0]] || 0 : 0));
                    const r = S.map((s) => rt(customer, e, s[0], x, entries));
                    const a = S.map((_, i) => q[i] * r[i]);
                    const sumQ = q.reduce((u, w) => u + w, 0);
                    const sumA = a.reduce((u, w) => u + w, 0);
                    return (
                      <TableRow key={x}>
                        <TableCell sx={tdSx}>{ix + 1}</TableCell>
                        <TableCell sx={{ ...tdSx, fontWeight: 700 }}>
                          {x.split('-').reverse().join('/')}
                        </TableCell>
                        <TableCell sx={tdSx}>{dayN(x)}</TableCell>
                        {q.map((v, i) => (
                          <TableCell key={`q_${i}`} sx={tdSx}>
                            {v || '-'}
                          </TableCell>
                        ))}
                        <TableCell sx={tdSx}>{sumQ}</TableCell>
                        {r.map((v, i) => (
                          <TableCell key={`r_${i}`} sx={tdSx}>
                            {v}
                          </TableCell>
                        ))}
                        {a.map((v, i) => (
                          <TableCell key={`a_${i}`} sx={tdSx}>
                            {v || '-'}
                          </TableCell>
                        ))}
                        <TableCell sx={tdSx}>{sumA}</TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={21} align="center" sx={{ ...tdSx, color: '#4a5364' }}>
                      No work recorded this month
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3} sx={{ ...tdSx, bgcolor: '#f0ebdc', fontWeight: 800 }}>
                    Total
                  </TableCell>
                  {S.map((s) => (
                    <TableCell key={`tq_${s[0]}`} sx={{ ...tdSx, bgcolor: '#f0ebdc', fontWeight: 700 }}>
                      {t.q[s[0]]}
                    </TableCell>
                  ))}
                  <TableCell sx={{ ...tdSx, bgcolor: '#f0ebdc', fontWeight: 700 }}>{t.qty}</TableCell>
                  {S.map((s) => (
                    <TableCell key={`tr_${s[0]}`} sx={{ ...tdSx, bgcolor: '#f0ebdc' }}>
                      NA
                    </TableCell>
                  ))}
                  {S.map((s) => (
                    <TableCell key={`ta_${s[0]}`} sx={{ ...tdSx, bgcolor: '#f0ebdc', fontWeight: 700 }}>
                      {t.a[s[0]]}
                    </TableCell>
                  ))}
                  <TableCell sx={{ ...tdSx, bgcolor: '#f0ebdc', fontWeight: 800 }}>{t.amt}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>

          <Typography
            align="right"
            sx={{ mt: 1.5, fontWeight: 800, color: '#101827', fontSize: { xs: 12, sm: 14 } }}
          >
            Amount payable: Rs. {t.amt}
          </Typography>
        </Paper>
      </DialogContent>
    </Dialog>
  );
}
