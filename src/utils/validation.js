import { S } from '../constants/services.js';

const asText = (v) => String(v ?? '').trim();

export function isValidMonth(v) {
  if (!/^\d{4}-\d{2}$/.test(v || '')) return false;
  const [y, m] = v.split('-').map(Number);
  return y >= 2000 && y <= 2100 && m >= 1 && m <= 12;
}

export function isValidDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function checkPhone(value, label) {
  const s = asText(value);
  if (!s) return null;
  if (!/^[0-9+\-\s()]{7,20}$/.test(s)) return `${label} must be 7-20 characters (digits and + - ( ))`;
  const digits = s.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return `${label} must contain 7-15 digits`;
  return null;
}

function checkRate(value, label) {
  if (value === '' || value === null || value === undefined) return `${label} rate is required`;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100000) return `${label} rate must be between 0 and 100000`;
  return null;
}

export function validateCustomerForm(payload) {
  const errors = {};
  const name = asText(payload.name);
  if (!name) errors.name = 'Customer name is required';
  else if (name.length > 120) errors.name = 'Customer name must be 120 characters or less';

  const phoneError = checkPhone(payload.phone, 'Mobile number');
  if (phoneError) errors.phone = phoneError;
  const phone2Error = checkPhone(payload.phone2, 'Secondary mobile number');
  if (phone2Error) errors.phone2 = phone2Error;

  const addr = asText(payload.addr);
  const name2 = asText(payload.name2);
  if (addr.length > 500) errors.addr = 'Address must be 500 characters or less';
  if (name2.length > 120) errors.name2 = 'Secondary contact name must be 120 characters or less';

  for (const [key, label] of S) {
    const error = checkRate(payload.rates?.[key], label);
    if (error) errors[`rates.${key}`] = error;
  }
  return errors;
}

export function validateShopForm(payload) {
  const errors = {};
  const name = asText(payload.name);
  if (!name) errors.name = 'Shop name is required';
  else if (name.length > 120) errors.name = 'Shop name must be 120 characters or less';
  const phoneError = checkPhone(payload.phone, 'Phone');
  if (phoneError) errors.phone = phoneError;
  return errors;
}

export function validatePaymentForm(payload) {
  const errors = {};
  if (!isValidDate(payload.date)) errors.date = 'Enter a valid date';
  const amt = Number(payload.amt);
  if (!Number.isFinite(amt) || amt <= 0 || amt > 10000000) {
    errors.amt = 'Amount must be greater than 0 and at most 10000000';
  }
  const mode = asText(payload.mode);
  if (!mode) errors.mode = 'Payment mode is required';
  else if (mode.length > 60) errors.mode = 'Payment mode must be 60 characters or less';
  if (payload.mo && !isValidMonth(payload.mo)) errors.mo = 'Month must be a valid YYYY-MM value';
  const note = asText(payload.note);
  if (note.length > 200) errors.note = 'Note must be 200 characters or less';
  return errors;
}

export function validateDayForm(counts, rates) {
  const errors = {};
  for (const [key, label] of S) {
    const count = Number(counts[key]);
    if (!Number.isInteger(count) || count < 0 || count > 100000) {
      errors[key] = `${label} count must be a whole number between 0 and 100000`;
    }
    const rate = Number(rates[key]);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100000) {
      errors[`rates.${key}`] = `${label} rate must be between 0 and 100000`;
    }
  }
  return errors;
}

export function firstError(errors) {
  return Object.values(errors)[0] || '';
}
