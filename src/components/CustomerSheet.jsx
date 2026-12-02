import { useState } from 'react';
import { S } from '../constants/services.js';

export default function CustomerSheet({ customer, onClose, onSave, onDelete }) {
  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [addr, setAddr] = useState(customer?.addr || '');
  const [name2, setName2] = useState(customer?.name2 || '');
  const [phone2, setPhone2] = useState(customer?.phone2 || '');
  const [rates, setRates] = useState(() =>
    Object.fromEntries(S.map(([key, , def]) => [key, String(customer?.rates?.[key] ?? def)]))
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await onSave(customer?.id || null, {
        name: trimmed,
        phone: phone.trim(),
        addr: addr.trim(),
        name2: name2.trim(),
        phone2: phone2.trim(),
        rates: Object.fromEntries(
          S.map(([key]) => [key, Math.max(0, parseFloat(rates[key]) || 0)])
        ),
      });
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
        <input value={name} onChange={(e) => setName(e.target.value)} />

        <label>Mobile number</label>
        <input value={phone} inputMode="tel" onChange={(e) => setPhone(e.target.value)} />

        <label>Address</label>
        <textarea rows={2} value={addr} onChange={(e) => setAddr(e.target.value)} />

        <label>Secondary contact name (optional)</label>
        <input value={name2} onChange={(e) => setName2(e.target.value)} />

        <label>Secondary contact mobile (optional)</label>
        <input value={phone2} inputMode="tel" onChange={(e) => setPhone2(e.target.value)} />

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
                onChange={(e) => setRates((prev) => ({ ...prev, [key]: e.target.value }))}
              />
            </div>
          ))}
        </div>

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
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
