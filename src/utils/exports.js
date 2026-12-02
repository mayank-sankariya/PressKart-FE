import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { S } from '../constants/services.js';
import {
  custLines,
  dayN,
  monthDays,
  monthLabel,
  paidFor,
  rt,
  totals,
} from './calculations.js';

export function fileNameFor(customerName, month, ext = 'pdf') {
  return `Invoice_${customerName}_${month}`.replace(/[^\w-]+/g, '_') + `.${ext}`;
}

export function buildPdf({ customer, shop, month, entries, invNo }) {
  const t = totals(customer, month, entries);
  const now = new Date();
  const d = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });

  d.setFont('helvetica', 'bold');
  d.setFontSize(17);
  d.text('Iron & Laundry Charges Invoice', 148.5, 14, { align: 'center' });
  d.setFont('helvetica', 'normal');

  let y = 20;
  d.setFontSize(10);
  const sh = [shop.name, shop.phone ? `Phone: ${shop.phone}` : ''].filter(Boolean).join('  |  ');
  if (sh) {
    d.text(sh, 148.5, y, { align: 'center' });
    y += 5;
  }
  y += 6;

  d.setFontSize(11);
  d.text(`Bill to: ${customer.name}`, 14, y);
  d.setFont('helvetica', 'normal');
  d.setFontSize(10);
  let yy = y;
  custLines(customer).forEach((l) => {
    d.splitTextToSize(l, 170).forEach((x) => {
      yy += 5;
      d.text(x, 14, yy);
    });
  });

  d.text(`Invoice No: ${invNo}`, 283, y, { align: 'right' });
  d.text(`Date: ${now.toLocaleDateString('en-IN')}`, 283, y + 5, { align: 'right' });
  d.text(`Period: ${monthLabel(month)}`, 283, y + 10, { align: 'right' });

  const hy = Math.max(yy, y + 10) + 7;
  d.setFont('helvetica', 'bold');
  d.setFontSize(12);
  d.text('Number of Cloth & Rate Per Cloth Summary', 148.5, hy, { align: 'center' });
  d.setFont('helvetica', 'normal');

  const N = S.map((s) => s[1]);
  const G = (txt, n, col) => ({ content: txt, colSpan: n, styles: { fillColor: col, halign: 'center' } });
  const C0 = [0, 0, 0];
  const C1 = [29, 53, 87];
  const C2 = [190, 120, 20];
  const C3 = [45, 122, 95];

  const body = monthDays(month).map((x, ix) => {
    const e = entries[x];
    const q = S.map((s) => (e ? +e[s[0]] || 0 : 0));
    const r = S.map((s) => rt(customer, e, s[0], x, entries));
    const a = S.map((_, i) => q[i] * r[i]);
    return [
      ix + 1,
      x.split('-').reverse().join('/'),
      dayN(x),
      ...q.map((v) => v || '-'),
      q.reduce((u, v) => u + v, 0),
      ...r,
      ...a.map((v) => v || '-'),
      a.reduce((u, v) => u + v, 0),
    ];
  });

  autoTable(d, {
    startY: hy + 4,
    theme: 'grid',
    showHead: 'everyPage',
    styles: { fontSize: 6.8, halign: 'center', cellPadding: 0.8 },
    headStyles: { fontStyle: 'bold', valign: 'middle' },
    footStyles: { fillColor: [240, 235, 220], textColor: 20, fontStyle: 'bold' },
    columnStyles: {
      0: { textColor: [0, 0, 0] },
      1: { textColor: [0, 0, 0], fontStyle: 'bold' },
      2: { textColor: [0, 0, 0] },
    },
    head: [
      [
        { content: 'Sr. No.', rowSpan: 2, styles: { fillColor: C0, valign: 'middle' } },
        { content: 'Date', rowSpan: 2, styles: { fillColor: C0, valign: 'middle' } },
        { content: 'Day', rowSpan: 2, styles: { fillColor: C0, valign: 'middle' } },
        G('Number of Clothes', 6, C1),
        G('Rate Per Cloth (Rs.)', 5, C2),
        G('Total Rs.', 6, C3),
      ],
      [
        ...N.concat(['Total']).map((x) => ({ content: x, styles: { fillColor: C1 } })),
        ...N.map((x) => ({ content: x, styles: { fillColor: C2 } })),
        ...N.concat(['Total']).map((x) => ({ content: x, styles: { fillColor: C3 } })),
      ],
    ],
    body,
    foot: [
      [
        { content: 'Total', colSpan: 3 },
        ...S.map((s) => t.q[s[0]]),
        t.qty,
        ...S.map(() => 'NA'),
        ...S.map((s) => t.a[s[0]]),
        t.amt,
      ],
    ],
  });

  d.setFontSize(12);
  d.setFont('helvetica', 'bold');
  d.text(`Amount payable: Rs. ${t.amt}`, 283, d.lastAutoTable.finalY + 8, { align: 'right' });
  return d;
}

export async function buildWorkbook({ customer, shop, month, entries, pay, invNo }) {
  const t = totals(customer, month, entries);
  const days = monthDays(month);
  const paid = paidFor(customer, month, pay);
  const now = new Date();

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Invoice', {
    pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  const thin = { style: 'thin', color: { argb: 'FFBBBBBB' } };
  const bd = { top: thin, left: thin, bottom: thin, right: thin };

  const put = (r, cc, v, o = {}) => {
    const x = ws.getCell(r, cc);
    x.value = v;
    x.font = { name: 'Trebuchet MS', size: 10, ...(o.font || {}) };
    if (o.fill) x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: o.fill } };
    if (o.al) x.alignment = o.al;
    if (o.bd) x.border = bd;
    if (o.fmt) x.numFmt = o.fmt;
    return x;
  };

  const mg = (r1, c1, r2, c2, v, o = {}) => {
    ws.mergeCells(r1, c1, r2, c2);
    for (let r = r1; r <= r2; r++) {
      for (let k = c1; k <= c2; k++) {
        if (r !== r1 || k !== c1) put(r, k, null, o);
      }
    }
    put(r1, c1, v, o);
  };

  const W = 'FFFFFFFF';
  const cen = { horizontal: 'center', vertical: 'middle' };
  const K0 = 'FF000000';
  const K1 = 'FF1D3557';
  const K2 = 'FFBE7814';
  const K3 = 'FF2D7A5F';
  const cC = 4;
  const cT = 9;
  const cR = 10;
  const cA = 15;
  const cG = 20;

  ws.columns = Array.from({ length: 20 }, (_, i) => ({
    width: i === 0 ? 6 : i === 1 ? 12 : i === 2 ? 6 : i < 9 ? 9 : i < 14 ? 8 : 10,
  }));

  mg(1, 1, 1, 20, 'Iron & Laundry Charges Invoice', { font: { bold: true, size: 16 }, al: cen });
  let r = 2;
  const sh = [shop.name, shop.phone ? `Phone: ${shop.phone}` : ''].filter(Boolean).join('  |  ');
  if (sh) {
    mg(r, 1, r, 20, sh, { al: cen });
    r++;
  }
  r++;

  const L = [`Bill to: ${customer.name}`, ...custLines(customer)];
  const R = [`Invoice No: ${invNo}`, `Date: ${now.toLocaleDateString('en-IN')}`, `Period: ${monthLabel(month)}`];
  const n = Math.max(L.length, R.length);
  for (let i = 0; i < n; i++) {
    if (L[i] != null) mg(r + i, 1, r + i, 10, L[i], { font: { bold: i === 0 } });
    if (R[i] != null) mg(r + i, 15, r + i, 20, R[i], { al: { horizontal: 'right' } });
  }

  r += n + 1;
  mg(r, 1, r, 20, 'Number of Cloth & Rate Per Cloth Summary', { font: { bold: true, size: 12 }, al: cen });

  const h1 = r + 1;
  const h2 = r + 2;
  const hf = { font: { bold: true, color: { argb: W } }, al: cen, bd: 1 };
  mg(h1, 1, h2, 1, 'Sr. No.', { fill: K0, ...hf });
  mg(h1, 2, h2, 2, 'Date', { fill: K0, ...hf });
  mg(h1, 3, h2, 3, 'Day', { fill: K0, ...hf });
  mg(h1, cC, h1, cT, 'Number of Clothes', { fill: K1, ...hf });
  mg(h1, cR, h1, cA - 1, 'Rate Per Cloth (Rs.)', { fill: K2, ...hf });
  mg(h1, cA, h1, cG, 'Total Rs.', { fill: K3, ...hf });

  const N = S.map((x) => x[1]);
  N.forEach((x, i) => {
    put(h2, cC + i, x, { fill: K1, ...hf });
    put(h2, cR + i, x, { fill: K2, ...hf });
    put(h2, cA + i, x, { fill: K3, ...hf });
  });
  put(h2, cT, 'Total', { fill: K1, ...hf });
  put(h2, cG, 'Total', { fill: K3, ...hf });

  const col = (k) => ws.getColumn(k).letter;
  const d0 = h2 + 1;
  const tr = d0 + days.length;
  const cn = { al: { horizontal: 'center' }, bd: 1 };

  days.forEach((dt, i) => {
    const row = d0 + i;
    const e = entries[dt];
    const [y, m, dd] = dt.split('-').map(Number);
    let qs = 0;
    let as = 0;
    put(row, 1, i + 1, cn);
    put(row, 2, new Date(Date.UTC(y, m - 1, dd)), {
      font: { bold: true, color: { argb: K0 } },
      al: { horizontal: 'center' },
      bd: 1,
      fmt: 'dd/mm/yyyy',
    });
    put(row, 3, dayN(dt), { font: { color: { argb: K0 } }, ...cn });

    S.forEach((s, k) => {
      const q = e ? +e[s[0]] || 0 : 0;
      const rate = rt(customer, e, s[0], dt, entries);
      qs += q;
      as += q * rate;
      put(row, cC + k, q || null, cn);
      put(row, cR + k, rate, cn);
      put(row, cA + k, { formula: `${col(cC + k)}${row}*${col(cR + k)}${row}`, result: q * rate }, cn);
    });

    put(row, cT, { formula: `SUM(${col(cC)}${row}:${col(cT - 1)}${row})`, result: qs }, { font: { bold: true }, ...cn });
    put(row, cG, { formula: `SUM(${col(cA)}${row}:${col(cG - 1)}${row})`, result: as }, { font: { bold: true }, ...cn });
  });

  const ft = { font: { bold: true }, fill: 'FFF0EBDC', al: { horizontal: 'center' }, bd: 1 };
  mg(tr, 1, tr, 3, 'Total', ft);
  for (let k = cC; k <= cT; k++) {
    put(
      tr,
      k,
      { formula: `SUM(${col(k)}${d0}:${col(k)}${tr - 1})`, result: k === cT ? t.qty : t.q[S[k - cC][0]] },
      ft
    );
  }
  for (let k = cR; k < cA; k++) put(tr, k, 'NA', ft);
  for (let k = cA; k <= cG; k++) {
    put(
      tr,
      k,
      { formula: `SUM(${col(k)}${d0}:${col(k)}${tr - 1})`, result: k === cG ? t.amt : t.a[S[k - cA][0]] },
      ft
    );
  }

  const lab = { font: { bold: true }, al: { horizontal: 'right' } };
  const L2 = col(cG);
  mg(tr + 2, cA, tr + 2, cG - 1, 'Amount payable (Rs.)', lab);
  put(tr + 2, cG, { formula: `${L2}${tr}`, result: t.amt }, { font: { bold: true }, al: { horizontal: 'center' }, bd: 1 });
  mg(tr + 3, cA, tr + 3, cG - 1, 'Received so far (Rs.)', lab);
  put(tr + 3, cG, paid, { al: { horizontal: 'center' }, bd: 1 });
  mg(tr + 4, cA, tr + 4, cG - 1, 'Balance due (Rs.)', lab);
  put(
    tr + 4,
    cG,
    { formula: `${L2}${tr + 2}-${L2}${tr + 3}`, result: t.amt - paid },
    { font: { bold: true }, al: { horizontal: 'center' }, bd: 1 }
  );

  ws.views = [{ state: 'frozen', xSplit: 3, ySplit: h2 }];
  return wb;
}

export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function deliverBlob(blob, filename, mimeType, month) {
  let file = null;
  try {
    file = new File([blob], filename, { type: mimeType });
  } catch {
    file = null;
  }

  if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `Invoice ${monthLabel(month)}` });
      return 'Shared.';
    } catch (e) {
      if (e && e.name === 'AbortError') return '';
    }
  }

  triggerDownload(blob, filename);
  return 'File downloaded.';
}
