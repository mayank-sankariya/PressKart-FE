import { useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { S } from '../constants/services.js';
import { custLines } from '../utils/calculations.js';
import { validateShopForm } from '../utils/validation.js';

const initialsOf = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

export default function CustomersTab({ shop, customers, onSaveShop, onEditCustomer }) {
  const [name, setName] = useState(shop.name || '');
  const [phone, setPhone] = useState(shop.phone || '');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState('');

  useEffect(() => {
    setName(shop.name || '');
    setPhone(shop.phone || '');
  }, [shop.name, shop.phone]);

  const clearError = (key) => {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: '' } : prev));
    if (saved) setSaved('');
  };

  const handleSaveShop = async () => {
    const payload = { name, phone };
    const nextErrors = validateShopForm(payload);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      await onSaveShop(payload);
      setErrors({});
      setSaved('Shop details saved.');
    } catch (err) {
      setErrors(err.fields && Object.keys(err.fields).length ? err.fields : { form: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Card variant="outlined" sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
            <Box>
              <Typography variant="overline" color="text.secondary">
                Invoice header
              </Typography>
              <Typography sx={{ fontWeight: 800 }}>Shop details</Typography>
              <Typography variant="body2" color="text.secondary">
                Shown on every invoice PDF
              </Typography>
            </Box>
            <Chip size="small" variant="outlined" label="Shop" />
          </Stack>

          <Stack spacing={2} sx={{ mt: 2 }}>
            <Box>
              <Typography component="label" htmlFor="shop-name" sx={{ fontWeight: 600, fontSize: 14 }}>
                Shop / your name
              </Typography>
              <Box sx={{ mt: 0.75 }}>
                <TextField
                  id="shop-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError('name');
                  }}
                  error={Boolean(errors.name)}
                  helperText={errors.name}
                />
              </Box>
            </Box>

            <Box>
              <Typography component="label" htmlFor="shop-phone" sx={{ fontWeight: 600, fontSize: 14 }}>
                Phone
              </Typography>
              <Box sx={{ mt: 0.75 }}>
                <TextField
                  id="shop-phone"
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
              </Box>
            </Box>

            {errors.form ? <Alert severity="error">{errors.form}</Alert> : null}
            {saved ? <Alert severity="success">{saved}</Alert> : null}

            <Button fullWidth variant="contained" onClick={handleSaveShop} disabled={saving}>
              {saving ? 'Saving…' : 'Save header'}
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="overline" color="text.secondary">
          Customers
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {customers.length} saved
        </Typography>
      </Stack>

      <Card variant="outlined" sx={{ mb: 2, overflow: 'hidden' }}>
        {customers.length ? (
          <List disablePadding>
            {customers.map((c, index) => (
              <ListItem
                key={c.id}
                divider={index < customers.length - 1}
                alignItems="flex-start"
                sx={{ py: 1.75, px: { xs: 1.5, sm: 2 }, gap: { xs: 1, sm: 1.5 } }}
              >
                <ListItemAvatar sx={{ minWidth: 0 }}>
                  <Avatar
                    sx={{
                      bgcolor: (t) => t.palette.primary.main,
                      color: (t) => t.palette.primary.contrastText,
                      fontWeight: 800,
                      width: 42,
                      height: 42,
                    }}
                  >
                    {initialsOf(c.name) || '?'}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  disableTypography
                  sx={{ minWidth: 0 }}
                  primary={<Typography sx={{ fontWeight: 700 }}>{c.name}</Typography>}
                  secondary={
                    <Box sx={{ mt: 0.25 }}>
                      {custLines(c).map((line, i) => (
                        <Typography key={i} variant="caption" color="text.secondary" display="block">
                          {line}
                        </Typography>
                      ))}
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.75 }}>
                        {S.map(([key, label]) => (
                          <Chip
                            key={key}
                            size="small"
                            variant="outlined"
                            label={`${label} ${c.rates?.[key] ?? ''}`}
                          />
                        ))}
                      </Box>
                    </Box>
                  }
                />
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => onEditCustomer(c.id)}
                  sx={{ flexShrink: 0 }}
                >
                  Edit
                </Button>
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography color="text.secondary" sx={{ p: 3 }}>
            No customers yet. Add your first customer below.
          </Typography>
        )}
      </Card>

      <Button fullWidth variant="contained" startIcon={<AddIcon />} onClick={() => onEditCustomer(null)}>
        Add customer
      </Button>
    </>
  );
}
