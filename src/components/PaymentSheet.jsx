import { useState } from 'react';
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
            <input
              type="date"
              value={date}
              style={errors.date ? { borderColor: 'var(--bad)' } : undefined}
              onChange={(e) => {
                setDate(e.target.value);
                clearError('date');
              }}
            />
            {errors.date ? <div className="err">{errors.date}</div> : null}
          </div>
          <div>
            <label>Amount (Rs.)</label>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={amt}
              style={errors.amt ? { borderColor: 'var(--bad)' } : undefined}
              onChange={(e) => {
                setAmt(e.target.value);
                clearError('amt');
              }}
            />
            {errors.amt ? <div className="err">{errors.amt}</div> : null}
          </div>
        </div>

        <label>Received by</label>
        <select
          value={modeSel}
          style={errors.mode ? { borderColor: 'var(--bad)' } : undefined}
          onChange={(e) => {
            setModeSel(e.target.value);
            clearError('mode');
          }}
        >
          {PM.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        {errors.mode ? <div className="err">{errors.mode}</div> : null}

        {modeSel === 'Other' ? (
          <input
            placeholder="Mode name (e.g. Paytm, Cheque)"
            value={otherMode}
            onChange={(e) => {
              setOtherMode(e.target.value);
              clearError('mode');
            }}
            style={{ marginTop: 6, ...(errors.mode ? { borderColor: 'var(--bad)' } : {}) }}
          />
        ) : null}

        <label>Against invoice / month</label>
        <select
          value={selectedMo}
          style={errors.mo ? { borderColor: 'var(--bad)' } : undefined}
          onChange={(e) => handleMonthChange(e.target.value)}
        >
          <option value="">On account / advance</option>
          {ms.map((mm) => (
            <option key={mm} value={mm}>
              {monthLabel(mm)}
              {inv[`${customer.id}|${mm}`] ? ` · ${inv[`${customer.id}|${mm}`]}` : ''} · Due Rs.{' '}
              {bal(mm)}
            </option>
          ))}
        </select>
        {errors.mo ? <div className="err">{errors.mo}</div> : null}

        <label>Note (UPI ref, cheque no., part payment…)</label>
        <input
          value={note}
          style={errors.note ? { borderColor: 'var(--bad)' } : undefined}
          onChange={(e) => {
            setNote(e.target.value);
            clearError('note');
          }}
        />
        {errors.note ? <div className="err">{errors.note}</div> : null}
        {errors.form ? <div className="err" style={{ marginTop: 8 }}>{errors.form}</div> : null}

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
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
