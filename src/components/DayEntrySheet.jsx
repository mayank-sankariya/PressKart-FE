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
  FormHelperText,
  IconButton,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import RemoveIcon from '@mui/icons-material/Remove';
import { S } from '../constants/services.js';
import { dayAmt, fmtD, rt } from '../utils/calculations.js';
import { validateDayForm } from '../utils/validation.js';

function Stepper({ value, onChange, onStep, error, helperText, step = 1, inputMode = 'numeric' }) {
  return (
    <Box sx={{ mt: 0.5 }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <IconButton
          aria-label="Decrease"
          onClick={() => onStep(-1)}
          size="small"
          sx={{ width: 42, height: 42, flexShrink: 0, border: 1, borderColor: 'divider' }}
        >
          <RemoveIcon fontSize="small" />
        </IconButton>
        <TextField
          type="number"
          value={value}
          onChange={onChange}
          error={Boolean(error)}
          slotProps={{ htmlInput: { inputMode, min: 0, step: step === 1 ? 1 : 'any' } }}
          sx={{ '& input': { textAlign: 'center', fontWeight: 700 } }}
        />
        <IconButton
          aria-label="Increase"
          onClick={() => onStep(1)}
          size="small"
          sx={{ width: 42, height: 42, flexShrink: 0, border: 1, borderColor: 'divider' }}
        >
          <AddIcon fontSize="small" />
        </IconButton>
      </Stack>
      {error ? (
        <FormHelperText error sx={{ mx: 0, mt: 0.75 }}>
          {helperText}
        </FormHelperText>
      ) : null}
    </Box>
  );
}

export default function DayEntrySheet({ customer, date, entries, onClose, onSave, onClear }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const existing = entries[date] || {};
  const [counts, setCounts] = useState(() =>
    Object.fromEntries(S.map((s) => [s[0], String(+existing[s[0]] || 0)]))
  );
  const [rates, setRates] = useState(() =>
    Object.fromEntries(S.map((s) => [s[0], String(rt(customer, existing, s[0], date, entries))]))
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const numericCounts = Object.fromEntries(
    S.map((s) => [s[0], Math.max(0, parseInt(counts[s[0]], 10) || 0)])
  );
  const numericRates = Object.fromEntries(
    S.map((s) => [s[0], Math.max(0, parseFloat(rates[s[0]]) || 0)])
  );

  const clearError = (key) => {
    setErrors((prev) => (prev[key] || prev.form ? { ...prev, [key]: '', form: '' } : prev));
  };

  const stepQty = (key, delta) => {
    setCounts((prev) => ({
      ...prev,
      [key]: String(Math.max(0, Math.min(100000, (parseInt(prev[key], 10) || 0) + delta))),
    }));
    clearError(key);
  };

  const stepRate = (key, delta) => {
    setRates((prev) => ({
      ...prev,
      [key]: String(
        Math.max(0, Math.min(100000, Math.round(((parseFloat(prev[key]) || 0) + delta) * 100) / 100))
      ),
    }));
    clearError(`rates.${key}`);
  };

  const totalAmount = dayAmt(customer, { ...numericCounts, r: numericRates }, entries, date);

  const handleSave = async () => {
    const nextErrors = validateDayForm(counts, rates);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      await onSave(date, { ...numericCounts, r: numericRates });
    } catch (err) {
      setErrors(err.fields && Object.keys(err.fields).length ? err.fields : { form: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    setSaving(true);
    try {
      await onClear(date);
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullScreen={fullScreen} fullWidth maxWidth="sm" scroll="paper">
      <DialogTitle sx={{ pr: 6 }}>
        <Stack direction="row" alignItems="flex-start" spacing={1} sx={{ pr: 1 }}>
          <Stack sx={{ flex: 1 }}>
            <Typography variant="h6" component="div">
              {customer.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {fmtD(date)} · garments and rates
            </Typography>
          </Stack>
          <Chip
            label={`Rs. ${totalAmount}`}
            size="small"
            sx={{
              bgcolor: (t) => alpha(t.palette.primary.main, 0.12),
              color: 'primary.main',
              fontWeight: 700,
            }}
          />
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
        {S.map(([key, label], index) => {
          const countErr = errors[key];
          const rateErr = errors[`rates.${key}`];
          const lineAmount = Math.round(numericCounts[key] * numericRates[key] * 100) / 100;

          return (
            <Box
              key={key}
              sx={{
                py: 1.75,
                borderBottom: index < S.length - 1 ? 1 : 0,
                borderColor: 'divider',
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                <Typography sx={{ fontWeight: 700 }}>{label}</Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  Rs. {lineAmount}
                </Typography>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 1.5,
                  mt: 1,
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Number of clothes
                  </Typography>
                  <Stepper
                    value={counts[key]}
                    onChange={(e) => {
                      setCounts((prev) => ({ ...prev, [key]: e.target.value }));
                      clearError(key);
                    }}
                    onStep={(delta) => stepQty(key, delta)}
                    error={countErr}
                    helperText={countErr}
                  />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Rate (Rs.)
                  </Typography>
                  <Stepper
                    value={rates[key]}
                    onChange={(e) => {
                      setRates((prev) => ({ ...prev, [key]: e.target.value }));
                      clearError(`rates.${key}`);
                    }}
                    onStep={(delta) => stepRate(key, delta)}
                    error={rateErr}
                    helperText={rateErr}
                    inputMode="decimal"
                  />
                </Box>
              </Box>
            </Box>
          );
        })}

        {errors.form ? (
          <Alert severity="error" sx={{ mt: 2 }}>
            {errors.form}
          </Alert>
        ) : null}

        <Box
          sx={{
            mt: 2.5,
            p: 2,
            borderRadius: 2.5,
            bgcolor: (t) => alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.16 : 0.07),
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography sx={{ fontWeight: 700 }}>Total</Typography>
          <Typography sx={{ fontWeight: 800, fontSize: 18 }}>Rs. {totalAmount}</Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5, gap: 1, flexWrap: 'wrap' }}>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button color="error" onClick={handleClear} disabled={saving}>
          Clear day
        </Button>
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
