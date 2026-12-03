import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import { PM } from '../constants/services.js';
import { monthLabel, pad, paidFor } from '../utils/calculations.js';
import { validatePaymentForm } from '../utils/validation.js';

export default function PaymentSheet({
  customer,
  month,
  pay,
  inv,
  months = [],
  billedByMonth = {},
  paymentId,
  initialMonth,
  onClose,
  onSave,
  onDelete,
}) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const existing = paymentId ? pay.find((x) => x.id === paymentId) : null;
  const cm = existing ? existing.mo : initialMonth === undefined ? month : initialMonth;

  const ms = [...months];
  if (cm && !ms.includes(cm)) ms.push(cm);
  ms.sort().reverse();

  const billed = (mm) => Number(billedByMonth[mm]) || 0;
  const bal = (mm) => billed(mm) - paidFor(customer, mm, pay, existing?.id || null);

  const n = new Date();
  const today = `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;

  const knownMode = existing ? PM.includes(existing.mode) : true;
  const initialModeSel = existing ? (knownMode ? existing.mode : 'Other') : 'Cash';

  const [date, setDate] = useState(existing ? existing.date : today);
  const [amt, setAmt] = useState(
    existing ? String(existing.amt) : cm ? String(Math.max(0, bal(cm))) : ''
  );
  const [modeSel, setModeSel] = useState(initialModeSel);
  const [otherMode, setOtherMode] = useState(existing && !knownMode ? existing.mode : '');
  const [selectedMo, setSelectedMo] = useState(cm || '');
  const [note, setNote] = useState(existing?.note || '');
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  const clearError = (key) => {
    setErrors((prev) => (prev[key] || prev.form ? { ...prev, [key]: '', form: '' } : prev));
  };

  const handleMonthChange = (val) => {
    setSelectedMo(val);
    clearError('mo');
    if (!existing && val) {
      setAmt(String(Math.max(0, billed(val) - paidFor(customer, val, pay))));
    }
  };

  const handleSave = async () => {
    const payload = {
      customerId: customer.id,
      date,
      amt,
      mode: modeSel === 'Other' ? otherMode.trim() || 'Other' : modeSel,
      mo: selectedMo,
      note: note.trim(),
    };

    const nextErrors = validatePaymentForm(payload);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const parsedAmt = parseFloat(amt);
    setSaving(true);
    try {
      await onSave(existing?.id || null, { ...payload, amt: parsedAmt });
    } catch (err) {
      setErrors(err.fields && Object.keys(err.fields).length ? err.fields : { form: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setSaving(true);
    try {
      await onDelete(existing.id);
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullScreen={fullScreen} fullWidth maxWidth="sm" scroll="paper">
      <DialogTitle sx={{ pr: 6 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ pr: 1 }}>
          <Stack sx={{ flex: 1 }}>
            <Typography variant="h6" component="div">
              {existing ? 'Edit payment' : 'Record payment'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {customer.name}
            </Typography>
          </Stack>
          <Chip size="small" variant="outlined" label={existing ? 'Editing' : 'New'} />
        </Stack>
        <IconButton
          aria-label="Close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2,
            }}
          >
            <TextField
              label="Date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                clearError('date');
              }}
              error={Boolean(errors.date)}
              helperText={errors.date}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Amount (Rs.)"
              type="number"
              value={amt}
              onChange={(e) => {
                setAmt(e.target.value);
                clearError('amt');
              }}
              error={Boolean(errors.amt)}
              helperText={errors.amt}
              slotProps={{ htmlInput: { inputMode: 'decimal', min: 0, step: 'any' } }}
            />
          </Box>

          <TextField
            select
            label="Received by"
            value={modeSel}
            onChange={(e) => {
              setModeSel(e.target.value);
              clearError('mode');
            }}
            error={Boolean(errors.mode)}
            helperText={errors.mode}
          >
            {PM.map((m) => (
              <MenuItem key={m} value={m}>
                {m}
              </MenuItem>
            ))}
          </TextField>

          {modeSel === 'Other' ? (
            <TextField
              label="Mode name"
              placeholder="e.g. Paytm, Cheque"
              value={otherMode}
              onChange={(e) => {
                setOtherMode(e.target.value);
                clearError('mode');
              }}
              error={Boolean(errors.mode)}
            />
          ) : null}

          <TextField
            select
            label="Against invoice / month"
            value={selectedMo}
            onChange={(e) => handleMonthChange(e.target.value)}
            error={Boolean(errors.mo)}
            helperText={errors.mo}
          >
            <MenuItem value="">On account / advance</MenuItem>
            {ms.map((mm) => (
              <MenuItem key={mm} value={mm}>
                {monthLabel(mm)}
                {inv[`${customer.id}|${mm}`] ? ` · ${inv[`${customer.id}|${mm}`]}` : ''} · Due Rs.{' '}
                {bal(mm)}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Note"
            placeholder="UPI ref, cheque no., part payment…"
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              clearError('note');
            }}
            error={Boolean(errors.note)}
            helperText={errors.note}
            multiline
            minRows={2}
          />

          {errors.form ? <Alert severity="error">{errors.form}</Alert> : null}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5, gap: 1, flexWrap: 'wrap' }}>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        {existing ? (
          <Button color="error" onClick={handleDelete} disabled={saving}>
            {confirmDelete ? 'Tap again to delete' : 'Delete'}
          </Button>
        ) : null}
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={saving}
          sx={{ ml: 'auto', flex: { xs: 1, sm: 'none' }, minWidth: { sm: 120 } }}
        >
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
