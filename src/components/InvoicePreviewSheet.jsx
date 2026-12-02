import { S } from '../constants/services.js';
import {
  custLines,
  dayN,
  monthDays,
  monthLabel,
  previewInvNo,
  rt,
  totals,
} from '../utils/calculations.js';

export default function InvoicePreviewSheet({
  customer,
  shop,
  month,
  entries,
  inv,
  fy,
  message,
  onClose,
  onSharePdf,
  onSavePdf,
}) {
  const t = totals(customer, month, entries);
  const invNo = previewInvNo(customer, month, inv, fy);
  const days = monthDays(month);
  const sh = [shop.name, shop.phone ? `Phone: ${shop.phone}` : ''].filter(Boolean).join(' | ');
  const now = new Date();

  return (
    <div
      className="sheet"
      style={{ alignItems: 'stretch' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div style={{ borderRadius: 0, height: '100%', overflow: 'auto', maxWidth: 760, padding: 12 }}>
        <div className="row" style={{ marginBottom: 10, position: 'sticky', top: 0 }}>
          <button type="button" className="btn alt" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn" style={{ flex: 1 }} onClick={onSharePdf}>
            Send PDF
          </button>
          <button type="button" className="btn alt" onClick={onSavePdf}>
            Save
          </button>
        </div>

        <div id="pmsg" className="mut">
          {message}
        </div>

        <div className="pv">
          <h2>Iron &amp; Laundry Charges Invoice</h2>
          {sh ? <p>{sh}</p> : null}

          <div className="two">
            <div>
              <b>Bill to: {customer.name}</b>
              {custLines(customer).map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
            <div style={{ textAlign: 'right' }}>
              Invoice No: {invNo}
              <br />
              Date: {now.toLocaleDateString('en-IN')}
              <br />
              Period: {monthLabel(month)}
            </div>
          </div>

          <p style={{ margin: '10px 0 6px' }}>
            <b>Number of Cloth &amp; Rate Per Cloth Summary</b>
          </p>

          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th className="g0" rowSpan={2}>
                    Sr. No.
                  </th>
                  <th className="g0" rowSpan={2}>
                    Date
                  </th>
                  <th className="g0" rowSpan={2}>
                    Day
                  </th>
                  <th className="g1" colSpan={6}>
                    Number of Clothes
                  </th>
                  <th className="g2" colSpan={5}>
                    Rate Per Cloth (Rs.)
                  </th>
                  <th className="g3" colSpan={6}>
                    Total Rs.
                  </th>
                </tr>
                <tr>
                  {S.map((s) => (
                    <th key={`qc_${s[0]}`} className="g1">
                      {s[1]}
                    </th>
                  ))}
                  <th className="g1">Total</th>
                  {S.map((s) => (
                    <th key={`rc_${s[0]}`} className="g2">
                      {s[1]}
                    </th>
                  ))}
                  {S.map((s) => (
                    <th key={`ac_${s[0]}`} className="g3">
                      {s[1]}
                    </th>
                  ))}
                  <th className="g3">Total</th>
                </tr>
              </thead>
              <tbody>
                {days.length ? (
                  days.map((x, ix) => {
                    const e = entries[x];
                    const q = S.map((s) => (e ? +e[s[0]] || 0 : 0));
                    const r = S.map((s) => rt(customer, e, s[0], x, entries));
                    const a = S.map((_, i) => q[i] * r[i]);
                    const sumQ = q.reduce((u, w) => u + w, 0);
                    const sumA = a.reduce((u, w) => u + w, 0);
                    return (
                      <tr key={x}>
                        <td>{ix + 1}</td>
                        <td>{x.split('-').reverse().join('/')}</td>
                        <td>{dayN(x)}</td>
                        {q.map((v, i) => (
                          <td key={`q_${i}`}>{v || '-'}</td>
                        ))}
                        <td>{sumQ}</td>
                        {r.map((v, i) => (
                          <td key={`r_${i}`}>{v}</td>
                        ))}
                        {a.map((v, i) => (
                          <td key={`a_${i}`}>{v || '-'}</td>
                        ))}
                        <td>{sumA}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={21}>No work recorded this month</td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3}>Total</td>
                  {S.map((s) => (
                    <td key={`tq_${s[0]}`}>{t.q[s[0]]}</td>
                  ))}
                  <td>{t.qty}</td>
                  {S.map((s) => (
                    <td key={`tr_${s[0]}`}>NA</td>
                  ))}
                  {S.map((s) => (
                    <td key={`ta_${s[0]}`}>{t.a[s[0]]}</td>
                  ))}
                  <td>{t.amt}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <p style={{ textAlign: 'right', fontWeight: 700, marginTop: 8 }}>
            Amount payable: Rs. {t.amt}
          </p>
        </div>
      </div>
    </div>
  );
}
