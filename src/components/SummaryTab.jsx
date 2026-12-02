import { S } from '../constants/services.js';
import {
  dayAmt,
  fmtD,
  monthLabel,
  paidFor,
  previewInvNo,
  totals,
} from '../utils/calculations.js';

export default function SummaryTab({
  customer,
  month,
  entries,
  pay,
  inv,
  fy,
  message,
  onPreview,
  onSharePdf,
  onSavePdf,
  onExportXlsx,
  onRecordPayment,
}) {
  const t = totals(customer, month, entries);
  const paid = paidFor(customer, month, pay);
  const invNo = previewInvNo(customer, month, inv, fy);

  return (
    <>
      <div className="card">
        <b>{customer.name}</b>
        <div className="mut">
          {monthLabel(month)} · Invoice no: {invNo}
        </div>
        <div className="mut">
          Received Rs. {paid} · Balance Rs. {t.amt - paid}
        </div>
        <table>
          <thead>
            <tr>
              <th>Work</th>
              <th>Qty</th>
              <th>Rs.</th>
            </tr>
          </thead>
          <tbody>
            {S.map((s) => (
              <tr key={s[0]}>
                <td>{s[1]}</td>
                <td>{t.q[s[0]]}</td>
                <td>{t.a[s[0]]}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td>{t.qty}</td>
              <td>{t.amt}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="card scroll">
        <b>Day-wise</b>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Ir</th>
              <th>Kj</th>
              <th>Sr</th>
              <th>Wa</th>
              <th>Ot</th>
              <th>Rs.</th>
            </tr>
          </thead>
          <tbody>
            {t.days.length ? (
              t.days.map((d) => {
                const e = entries[d];
                return (
                  <tr key={d}>
                    <td>{fmtD(d).slice(0, 6)}</td>
                    {S.map((s) => (
                      <td key={s[0]}>{+e[s[0]] || '·'}</td>
                    ))}
                    <td>{dayAmt(customer, e, entries, d)}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="mut">
                  No work recorded this month
                </td>
              </tr>
            )}
          </tbody>
          {t.days.length ? (
            <tfoot>
              <tr>
                <td>Total</td>
                {S.map((s) => (
                  <td key={s[0]}>{t.q[s[0]]}</td>
                ))}
                <td>{t.amt}</td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>

      <button type="button" className="btn full" onClick={onPreview}>
        Preview invoice
      </button>
      <button type="button" className="btn alt full" onClick={onSharePdf}>
        Send invoice PDF
      </button>
      <button type="button" className="btn alt full" onClick={onSavePdf}>
        Save PDF
      </button>
      <button type="button" className="btn alt full" onClick={onExportXlsx}>
        Export to Excel
      </button>
      <button type="button" className="btn alt full" onClick={onRecordPayment}>
        Record payment for this month
      </button>
      <div id="msg" className="mut" style={{ marginTop: 8 }}>
        {message}
      </div>
    </>
  );
}
