import { useEffect, useState } from 'react';
import { S } from '../constants/services.js';
import { custLines } from '../utils/calculations.js';
import { validateShopForm } from '../utils/validation.js';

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
      setSaved('Saved.');
    } catch (err) {
      setErrors(err.fields && Object.keys(err.fields).length ? err.fields : { form: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="card">
        <b>Your invoice header</b>
        <label>Shop / your name</label>
        <input
          value={name}
          style={errors.name ? { borderColor: 'var(--bad)' } : undefined}
          onChange={(e) => {
            setName(e.target.value);
            clearError('name');
          }}
        />
        {errors.name ? <div className="err">{errors.name}</div> : null}

        <label>Phone</label>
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

        {errors.form ? <div className="err">{errors.form}</div> : null}
        {saved ? <div className="ok">{saved}</div> : null}

        <button type="button" className="btn full" onClick={handleSaveShop} disabled={saving}>
          {saving ? 'Saving...' : 'Save header'}
        </button>
      </div>

      {customers.map((c) => (
        <div className="card" key={c.id}>
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <b>{c.name}</b>
              {custLines(c).map((line, i) => (
                <div key={i} className="mut">
                  {line}
                </div>
              ))}
              <div className="mut">
                Rates: {S.map(([key, label]) => `${label} ${c.rates?.[key] ?? ''}`).join(' · ')}
              </div>
            </div>
            <button type="button" className="btn alt" onClick={() => onEditCustomer(c.id)}>
              Edit
            </button>
          </div>
        </div>
      ))}

      <button type="button" className="btn full" onClick={() => onEditCustomer(null)}>
        + Add customer
      </button>
    </>
  );
}
