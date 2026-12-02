import { S } from '../constants/services.js';
import { dayAmt, fmtD, monthDays, todayInMonth, totals } from '../utils/calculations.js';

export default function DailyEntryTab({ customer, month, entries, onOpenDay }) {
  const t = totals(customer, month, entries);
  const days = monthDays(month);

  return (
    <>
      <div className="card">
        <div className="mut">{customer.name} · this month</div>
        <div className="big">Rs. {t.amt}</div>
        <div className="mut">
          {t.qty} clothes · {t.days.length} working days
        </div>
        <button
          type="button"
          className="btn full"
          onClick={() => onOpenDay(todayInMonth(month))}
        >
          + Add work for today
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {days.map((d) => {
          const e = entries[d];
          const has = Boolean(e && S.some((s) => +e[s[0]] > 0));
          return (
            <div
              key={d}
              className={`day${has ? ' has' : ''}`}
              onClick={() => onOpenDay(d)}
            >
              <span>
                <b>{fmtD(d)}</b>
                {has ? (
                  <span className="mut">
                    {S.filter((s) => +e[s[0]] > 0)
                      .map((s) => `${s[1]} ${e[s[0]]}`)
                      .join(', ')}
                  </span>
                ) : null}
              </span>
              <span>
                {has ? `Rs. ${dayAmt(customer, e, entries, d)}` : <span className="mut">+</span>}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
