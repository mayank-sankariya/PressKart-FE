import { useState } from 'react';
import { S } from '../constants/services.js';
import { validateCustomerForm } from '../utils/validation.js';

export default function CustomerSheet({ customer, onClose, onSave, onDelete }) {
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
    <div
      className="sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div style={{ maxHeight: '92%', overflow: 'auto' }}>
        <b style={{ fontSize: 18 }}>{customer ? 'Edit' : 'New'} customer</b>

        <label>Name</label>
        <input
          value={name}
          style={errors.name ? { borderColor: 'var(--bad)' } : undefined}
          onChange={(e) => {
            setName(e.target.value);
            clearError('name');
          }}
        />
        {errors.name ? <div className="err">{errors.name}</div> : null}

        <label>Mobile number</label>
        <input
          value={phone}
          inputMode="tel"
          style={errors.phone ? { borderColor: 'var(--bad)' } : undefined}
          onChange={(e) => {
            setPhone(e.target.value);
            clearError('phone');
          }}
        />
        {errors.phone ? <div className="err">{errors.phone}</div> : null}

        <label>Address</label>
        <textarea
          rows={2}
          value={addr}
          style={errors.addr ? { borderColor: 'var(--bad)' } : undefined}
          onChange={(e) => {
            setAddr(e.target.value);
            clearError('addr');
          }}
        />
        {errors.addr ? <div className="err">{errors.addr}</div> : null}

        <label>Secondary contact name (optional)</label>
        <input
          value={name2}
          style={errors.name2 ? { borderColor: 'var(--bad)' } : undefined}
          onChange={(e) => {
            setName2(e.target.value);
            clearError('name2');
          }}
        />
        {errors.name2 ? <div className="err">{errors.name2}</div> : null}

        <label>Secondary contact mobile (optional)</label>
        <input
          value={phone2}
          inputMode="tel"
          style={errors.phone2 ? { borderColor: 'var(--bad)' } : undefined}
          onChange={(e) => {
            setPhone2(e.target.value);
            clearError('phone2');
          }}
        />
        {errors.phone2 ? <div className="err">{errors.phone2}</div> : null}

        <b style={{ display: 'block', marginTop: 14 }}>Rates per cloth (Rs.)</b>
        <div className="grid">
          {S.map(([key, label]) => (
            <div key={key}>
              <label>{label}</label>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={rates[key]}
                style={errors[`rates.${key}`] ? { borderColor: 'var(--bad)' } : undefined}
                onChange={(e) => {
                  setRates((prev) => ({ ...prev, [key]: e.target.value }));
                  clearError(`rates.${key}`);
                }}
              />
              {errors[`rates.${key}`] ? <div className="err">{errors[`rates.${key}`]}</div> : null}
            </div>
          ))}
        </div>

        {errors.form ? <div className="err" style={{ marginTop: 8 }}>{errors.form}</div> : null}

        <div className="row" style={{ marginTop: 12 }}>
          <button type="button" className="btn alt" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          {customer ? (
            <button type="button" className="btn bad" onClick={handleDelete} disabled={saving}>
              {confirmDelete ? 'Tap again' : 'Delete'}
            </button>
          ) : null}
          <button
            type="button"
            className="btn"
            style={{ flex: 1 }}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
