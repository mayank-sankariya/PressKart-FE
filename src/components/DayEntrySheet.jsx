import { useState } from 'react';
import { S } from '../constants/services.js';
import { dayAmt, fmtD, rt } from '../utils/calculations.js';
import { validateDayForm } from '../utils/validation.js';

export default function DayEntrySheet({ customer, date, entries, onClose, onSave, onClear }) {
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
    <div
      className="sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div>
        <b style={{ fontSize: 18 }}>
          {customer.name} · {fmtD(date)}
        </b>

        {S.map((s) => {
          const key = s[0];
          const label = s[1];
          const countErr = errors[key];
          const rateErr = errors[`rates.${key}`];
          return (
            <div className="st" key={key} style={{ alignItems: 'flex-start' }}>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <b>{label}</b>
                <span className="mut">Number of clothes</span>
                <span className="c">
                  <button type="button" onClick={() => stepQty(key, -1)}>
                    −
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={counts[key]}
                    style={countErr ? { borderColor: 'var(--bad)' } : undefined}
                    onChange={(e) => {
                      setCounts((prev) => ({ ...prev, [key]: e.target.value }));
                      clearError(key);
                    }}
                  />
                  <button type="button" onClick={() => stepQty(key, 1)}>
                    +
                  </button>
                </span>
                {countErr ? <span className="err">{countErr}</span> : null}
              </span>

              <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                <span className="mut" style={{ marginTop: 22 }}>
                  Rate (Rs.)
                </span>
                <span className="c">
                  <button type="button" className="mini" onClick={() => stepRate(key, -1)}>
                    −
                  </button>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    className="rt"
                    value={rates[key]}
                    style={rateErr ? { borderColor: 'var(--bad)' } : undefined}
                    onChange={(e) => {
                      setRates((prev) => ({ ...prev, [key]: e.target.value }));
                      clearError(`rates.${key}`);
                    }}
                  />
                  <button type="button" className="mini" onClick={() => stepRate(key, 1)}>
                    +
                  </button>
                </span>
                {rateErr ? <span className="err">{rateErr}</span> : null}
              </span>
            </div>
          );
        })}

        {errors.form ? <div className="err" style={{ marginTop: 8 }}>{errors.form}</div> : null}

        <div className="st">
          <b>Total</b>
          <b>Rs. {totalAmount}</b>
        </div>

        <div className="row">
          <button type="button" className="btn alt" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="btn alt" onClick={handleClear} disabled={saving}>
            Clear
          </button>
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
