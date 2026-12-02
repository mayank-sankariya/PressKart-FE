import { useState } from 'react';
import { PM } from '../constants/services.js';
import { monthLabel, pad, paidFor } from '../utils/calculations.js';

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
  const [amtError, setAmtError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleMonthChange = (val) => {
    setSelectedMo(val);
    if (!existing && val) {
      setAmt(String(Math.max(0, billed(val) - paidFor(customer, val, pay))));
    }
  };

  const handleSave = async () => {
    const parsedAmt = parseFloat(amt);
    if (!(parsedAmt > 0) || !date) {
      setAmtError(true);
      return;
    }
    setSaving(true);
    try {
      await onSave(existing?.id || null, {
        customerId: customer.id,
        date,
        amt: parsedAmt,
        mode: modeSel === 'Other' ? otherMode.trim() || 'Other' : modeSel,
        mo: selectedMo,
        note: note.trim(),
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
      await onDelete(existing.id);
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
        <b style={{ fontSize: 18 }}>
          {existing ? 'Edit' : 'Record'} payment · {customer.name}
        </b>

        <div className="grid">
          <div>
            <label>Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label>Amount (Rs.)</label>
            <input
              type="number"
              inputMode="decimal"
              value={amt}
              style={amtError ? { borderColor: 'var(--bad)' } : undefined}
              onChange={(e) => {
                setAmtError(false);
                setAmt(e.target.value);
              }}
            />
          </div>
        </div>

        <label>Received by</label>
        <select value={modeSel} onChange={(e) => setModeSel(e.target.value)}>
          {PM.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        {modeSel === 'Other' ? (
          <input
            placeholder="Mode name (e.g. Paytm, Cheque)"
            value={otherMode}
            onChange={(e) => setOtherMode(e.target.value)}
            style={{ marginTop: 6 }}
          />
        ) : null}

        <label>Against invoice / month</label>
        <select value={selectedMo} onChange={(e) => handleMonthChange(e.target.value)}>
          <option value="">On account / advance</option>
          {ms.map((mm) => (
            <option key={mm} value={mm}>
              {monthLabel(mm)}
              {inv[`${customer.id}|${mm}`] ? ` · ${inv[`${customer.id}|${mm}`]}` : ''} · Due Rs.{' '}
              {bal(mm)}
            </option>
          ))}
        </select>

        <label>Note (UPI ref, cheque no., part payment…)</label>
        <input value={note} onChange={(e) => setNote(e.target.value)} />

        <div className="row" style={{ marginTop: 12 }}>
          <button type="button" className="btn alt" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          {existing ? (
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
