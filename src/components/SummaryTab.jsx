import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { S } from '../constants/services.js';
import {
  dayAmt,
  fmtD,
  monthLabel,
  paidFor,
  previewInvNo,
  totals,
} from '../utils/calculations.js';

const cellSx = {
  px: { xs: 1, sm: 1.5 },
  py: 1,
  fontSize: { xs: 12, sm: 13 },
  whiteSpace: 'nowrap',
};

export default function SummaryTab({
  customer,
  month,
  entries,
  pay,
  inv,
  fy,
  onPreview,
  onSharePdf,
  onSavePdf,
  onExportXlsx,
  onRecordPayment,
}) {
  const t = totals(customer, month, entries);
  const paid = paidFor(customer, month, pay);
  const invNo = previewInvNo(customer, month, inv, fy);
  const balance = t.amt - paid;

  return (
    <>
      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
            <Box>
              <Typography variant="overline" color="text.secondary">
                {monthLabel(month)}
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: { xs: 16, sm: 18 } }}>
                {customer.name}
              </Typography>
            </Box>
            <Chip size="small" variant="outlined" label={`Invoice ${invNo}`} />
          </Stack>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 1,
              mt: 2,
            }}
          >
            {[
              ['Billed', `Rs. ${t.amt}`, false],
              ['Received', `Rs. ${paid}`, false],
              ['Balance', `Rs. ${balance}`, balance > 0],
            ].map(([label, value, due]) => (
              <Box
                key={label}
                sx={{
                  p: { xs: 1, sm: 1.5 },
                  borderRadius: 2.5,
                  bgcolor: (theme) =>
                    alpha(
                      theme.palette.primary.main,
                      theme.palette.mode === 'dark' ? 0.12 : 0.05
                    ),
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    display: 'block',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    fontWeight: 700,
                    fontSize: { xs: 9, sm: 11 },
                  }}
                >
                  {label}
                </Typography>
                <Typography
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: 14, sm: 17 },
                    color: due ? 'error.main' : 'text.primary',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {value}
                </Typography>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent sx={{ p: { xs: 1.5, sm: 2.5 }, '&:last-child': { pb: { xs: 1.5, sm: 2.5 } } }}>
          <Typography variant="overline" color="text.secondary">
            Work summary
          </Typography>
          <TableContainer>
            <Table size="small" sx={{ mt: 0.5 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ ...cellSx, fontWeight: 700 }}>Work</TableCell>
                  <TableCell align="right" sx={{ ...cellSx, fontWeight: 700 }}>
                    Qty
                  </TableCell>
                  <TableCell align="right" sx={{ ...cellSx, fontWeight: 700 }}>
                    Rs.
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {S.map((s) => (
                  <TableRow key={s[0]}>
                    <TableCell sx={cellSx}>{s[1]}</TableCell>
                    <TableCell align="right" sx={cellSx}>
                      {t.q[s[0]]}
                    </TableCell>
                    <TableCell align="right" sx={cellSx}>
                      {t.a[s[0]]}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell sx={{ ...cellSx, fontWeight: 800 }}>Total</TableCell>
                  <TableCell align="right" sx={{ ...cellSx, fontWeight: 800 }}>
                    {t.qty}
                  </TableCell>
                  <TableCell align="right" sx={{ ...cellSx, fontWeight: 800 }}>
                    {t.amt}
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent sx={{ p: { xs: 1.5, sm: 2.5 }, '&:last-child': { pb: { xs: 1.5, sm: 2.5 } } }}>
          <Typography variant="overline" color="text.secondary">
            Day-wise
          </Typography>
          <TableContainer sx={{ mt: 0.5 }}>
            <Table size="small" sx={{ minWidth: 520 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ ...cellSx, fontWeight: 700 }}>Date</TableCell>
                  <TableCell align="center" sx={{ ...cellSx, fontWeight: 700 }}>
                    Ir
                  </TableCell>
                  <TableCell align="center" sx={{ ...cellSx, fontWeight: 700 }}>
                    Kj
                  </TableCell>
                  <TableCell align="center" sx={{ ...cellSx, fontWeight: 700 }}>
                    Sr
                  </TableCell>
                  <TableCell align="center" sx={{ ...cellSx, fontWeight: 700 }}>
                    Wa
                  </TableCell>
                  <TableCell align="center" sx={{ ...cellSx, fontWeight: 700 }}>
                    Ot
                  </TableCell>
                  <TableCell align="right" sx={{ ...cellSx, fontWeight: 700 }}>
                    Rs.
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {t.days.length ? (
                  t.days.map((d) => {
                    const e = entries[d];
                    return (
                      <TableRow key={d}>
                        <TableCell sx={cellSx}>{fmtD(d).slice(0, 6)}</TableCell>
                        {S.map((s) => (
                          <TableCell key={s[0]} align="center" sx={cellSx}>
                            {+e[s[0]] || '·'}
                          </TableCell>
                        ))}
                        <TableCell align="right" sx={cellSx}>
                          {dayAmt(customer, e, entries, d)}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ ...cellSx, color: 'text.secondary' }}>
                      No work recorded this month
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
              {t.days.length ? (
                <TableFooter>
                  <TableRow>
                    <TableCell sx={{ ...cellSx, fontWeight: 800 }}>Total</TableCell>
                    {S.map((s) => (
                      <TableCell key={s[0]} align="center" sx={{ ...cellSx, fontWeight: 800 }}>
                        {t.q[s[0]]}
                      </TableCell>
                    ))}
                    <TableCell align="right" sx={{ ...cellSx, fontWeight: 800 }}>
                      {t.amt}
                    </TableCell>
                  </TableRow>
                </TableFooter>
              ) : null}
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Button fullWidth variant="contained" size="large" onClick={onPreview} sx={{ mb: 1.25 }}>
        Preview invoice
      </Button>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, minmax(0, 1fr))' },
          gap: 1.25,
        }}
      >
        <Button variant="outlined" onClick={onSharePdf}>
          Send PDF
        </Button>
        <Button variant="outlined" onClick={onSavePdf}>
          Save PDF
        </Button>
        <Button variant="outlined" onClick={onExportXlsx}>
          Export Excel
        </Button>
        <Button variant="outlined" onClick={onRecordPayment}>
          Record payment
        </Button>
      </Box>
    </>
  );
}
