import { fmtF, monthLabel, paidFor } from '../utils/calculations.js';

export default function PaymentsTab({
  customer,
  pay,
  inv,
  months = [],
  billedByMonth = {},
  onOpenPay,
}) {
  const mine = pay
    .filter((p) => p.cid === customer.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  const billed = Object.values(billedByMonth).reduce((a, b) => a + (Number(b) || 0), 0);
  const got = mine.reduce((a, p) => a + p.amt, 0);
  const bal = billed - got;
  const last = mine[0];

  return (
    <>
      <div className="card">
        <div className="mut">{customer.name}</div>
        <div className="big">
          {bal > 0
            ? `Balance due Rs. ${bal}`
            : bal < 0
            ? `Advance Rs. ${-bal}`
            : 'All settled'}
        </div>
        <div className="mut">
          Billed Rs. {billed} · Received Rs. {got}
        </div>
        <div style={{ marginTop: 6 }}>
          {last ? (
            <>
              Last payment: <b>Rs. {last.amt}</b> by {last.mode} on {fmtF(last.date)}
            </>
          ) : (
            <span className="mut">No payment received yet</span>
          )}
        </div>
        <button type="button" className="btn full" onClick={() => onOpenPay(null)}>
          + Record payment
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '10px 12px' }}>
          <b>Month-wise invoices</b>
        </div>
        {months.length ? (
          months.map((mo) => {
            const b = Number(billedByMonth[mo]) || 0;
            const pd = paidFor(customer, mo, pay);
            const due = b - pd;
            const invNo = inv[`${customer.id}|${mo}`];
            const chipClass = due <= 0 && b > 0 ? 'okC' : pd > 0 ? 'partC' : 'dueC';
            const chipLabel = due <= 0 && b > 0 ? 'Paid' : `Due ${due}`;

            return (
              <div key={mo} className="day" onClick={() => onOpenPay(null, mo)}>
                <span>
                  <b style={{ minWidth: 0 }}>{monthLabel(mo)}</b>
                  <br />
                  <span className="mut">{invNo || 'Invoice not made yet'}</span>
                </span>
                <span style={{ textAlign: 'right' }}>
                  Rs. {b}
                  <br />
                  <span className="mut">Paid {pd}</span>{' '}
                  <span className={`chip ${chipClass}`}>{chipLabel}</span>
                </span>
              </div>
            );
          })
        ) : (
          <div className="day mut">No work recorded yet</div>
        )}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '10px 12px' }}>
          <b>Payment history</b>
        </div>
        {mine.length ? (
          mine.map((p) => (
            <div key={p.id} className="day" onClick={() => onOpenPay(p.id)}>
              <span>
                <b style={{ minWidth: 0 }}>{fmtF(p.date)}</b> · {p.mode}
                <br />
                <span className="mut">
                  {p.mo ? monthLabel(p.mo) : 'On account'}
                  {p.note ? ` · ${p.note}` : ''}
                </span>
              </span>
              <b>Rs. {p.amt}</b>
            </div>
          ))
        ) : (
          <div className="day mut">No payments recorded</div>
        )}
      </div>
    </>
  );
}
