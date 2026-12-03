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
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import { S } from '../constants/services.js';
import { validateCustomerForm } from '../utils/validation.js';

export default function CustomerSheet({ customer, onClose, onSave, onDelete }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [addr, setAddr] = useState(customer?.addr || '');
  const [name2, setName2] = useState(customer?.name2 || '');
  const [phone2, setPhone2] = useState(customer?.phone2 || '');
  const [rates, setRates] = useState(() =>
    Object.fromEntries(S.map(([key, , def]) => [key, String(customer?.rates?.[key] ?? def)]))
  );
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  const clearError = (key) => {
    setErrors((prev) => (prev[key] || prev.form ? { ...prev, [key]: '', form: '' } : prev));
  };

  const handleSave = async () => {
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      addr: addr.trim(),
      name2: name2.trim(),
      phone2: phone2.trim(),
      rates,
    };
    const nextErrors = validateCustomerForm(payload);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      await onSave(customer?.id || null, {
        ...payload,
        rates: Object.fromEntries(S.map(([key]) => [key, Math.max(0, parseFloat(rates[key]) || 0)])),
      });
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
      await onDelete(customer.id);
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
          <Typography variant="h6" component="div" sx={{ flex: 1 }}>
            {customer ? 'Edit customer' : 'New customer'}
          </Typography>
          {customer ? <Chip size="small" variant="outlined" label="Existing" /> : null}
        </Stack>
        <Typography variant="body2" color="text.secondary">
          Contact details and per-cloth rates
        </Typography>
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
          <TextField
            label="Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
            error={Boolean(errors.name)}
            helperText={errors.name}
            required
            autoFocus
          />

          <TextField
            label="Mobile number"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearError('phone');
            }}
            error={Boolean(errors.phone)}
            helperText={errors.phone}
            slotProps={{ htmlInput: { inputMode: 'tel' } }}
          />

          <TextField
            label="Address"
            value={addr}
            onChange={(e) => {
              setAddr(e.target.value);
              clearError('addr');
            }}
            error={Boolean(errors.addr)}
            helperText={errors.addr}
            multiline
            minRows={2}
          />

          <TextField
            label="Secondary contact name (optional)"
            value={name2}
            onChange={(e) => {
              setName2(e.target.value);
              clearError('name2');
            }}
            error={Boolean(errors.name2)}
            helperText={errors.name2}
          />

          <TextField
            label="Secondary contact mobile (optional)"
            type="tel"
            value={phone2}
            onChange={(e) => {
              setPhone2(e.target.value);
              clearError('phone2');
            }}
            error={Boolean(errors.phone2)}
            helperText={errors.phone2}
            slotProps={{ htmlInput: { inputMode: 'tel' } }}
          />

          <Box>
            <Typography variant="overline" color="text.secondary">
              Rates per cloth (Rs.)
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2,
                mt: 0.5,
              }}
            >
              {S.map(([key, label]) => (
                <TextField
                  key={key}
                  label={label}
                  type="number"
                  value={rates[key]}
                  onChange={(e) => {
                    setRates((prev) => ({ ...prev, [key]: e.target.value }));
                    clearError(`rates.${key}`);
                  }}
                  error={Boolean(errors[`rates.${key}`])}
                  helperText={errors[`rates.${key}`]}
                  slotProps={{ htmlInput: { inputMode: 'decimal', min: 0, step: 'any' } }}
                />
              ))}
            </Box>
          </Box>

          {errors.form ? <Alert severity="error">{errors.form}</Alert> : null}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5, gap: 1, flexWrap: 'wrap' }}>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        {customer ? (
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
