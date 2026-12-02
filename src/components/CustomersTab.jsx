import { useEffect, useState } from 'react';
import { S } from '../constants/services.js';
import { custLines } from '../utils/calculations.js';

export default function CustomersTab({ shop, customers, onSaveShop, onEditCustomer }) {
  const [name, setName] = useState(shop.name || '');
  const [phone, setPhone] = useState(shop.phone || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(shop.name || '');
    setPhone(shop.phone || '');
  }, [shop.name, shop.phone]);

  const handleSaveShop = async () => {
    setSaving(true);
    try {
      await onSaveShop({ name, phone });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="card">
        <b>Your invoice header</b>
        <label>Shop / your name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <label>Phone</label>
        <input value={phone} inputMode="tel" onChange={(e) => setPhone(e.target.value)} />
        <button type="button" className="btn full" onClick={handleSaveShop} disabled={saving}>
          Save header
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
