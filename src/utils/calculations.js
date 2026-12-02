import { S } from '../constants/services.js';

export const pad = (n) => String(n).padStart(2, '0');

export function currentMonthStr(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
}

export function todayInMonth(month, now = new Date()) {
  const t = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return t.startsWith(month) ? t : `${month}-01`;
}

export function monthDays(mo) {
  const [y, m] = mo.split('-').map(Number);
  const n = new Date(y, m, 0).getDate();
  return Array.from({ length: n }, (_, i) => `${mo}-${pad(i + 1)}`);
}

export function fmtD(d) {
  const t = new Date(`${d}T00:00:00`);
  return `${pad(t.getDate())} ${t.toLocaleString('en-IN', { month: 'short' })} ${t.toLocaleString('en-IN', { weekday: 'short' })}`;
}

export function fmtF(d) {
  const t = new Date(`${d}T00:00:00`);
  return `${pad(t.getDate())} ${t.toLocaleString('en-IN', { month: 'short' })} ${t.getFullYear()}`;
}

export function dayN(x) {
  return new Date(`${x}T00:00:00`).toLocaleString('en-IN', { weekday: 'short' });
}

export function monthLabel(mo) {
  const [y, m] = mo.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' });
}

export function defRate(c, k, entries = {}) {
  let best = null;
  Object.keys(entries)
    .sort()
    .forEach((d) => {
      const e = entries[d];
      if (e && +e[k] > 0 && e.r && e.r[k] != null && e.r[k] !== '') {
        best = +e.r[k];
      }
    });
  if (best != null) return best;
  if (c?.rates && c.rates[k] != null) return +c.rates[k] || 0;
  return S.find((x) => x[0] === k)[2];
}

export function rateOn(c, d, k, entries = {}) {
  const ks = Object.keys(entries)
    .filter((x) => entries[x] && entries[x].r && entries[x].r[k] != null && entries[x].r[k] !== '')
    .sort();
  let pr = null;
  let nx = null;
  ks.forEach((x) => {
    if (x < d) pr = x;
    else if (x > d && nx === null) nx = x;
  });
  if (pr) return +entries[pr].r[k];
  if (nx) return +entries[nx].r[k];
  return c?.rates && c.rates[k] != null ? +c.rates[k] || 0 : S.find((x) => x[0] === k)[2];
}

export function rt(c, e, k, d, entries = {}) {
  if (e && e.r && e.r[k] != null && e.r[k] !== '') return +e.r[k];
  return d ? rateOn(c, d, k, entries) : defRate(c, k, entries);
}

export function dayAmt(c, e, entries = {}, d) {
  if (!e) return 0;
  return S.reduce((a, s) => a + (+e[s[0]] || 0) * rt(c, e, s[0], d, entries), 0);
}

export function fyOf(mo) {
  const [y, m] = mo.split('-').map(Number);
  const a = m >= 4 ? y : y - 1;
  return `${String(a % 100).padStart(2, '0')}-${String((a + 1) % 100).padStart(2, '0')}`;
}

export function previewInvNo(c, month, inv = {}, fy = {}) {
  if (!c) return '';
  const key = `${c.id}|${month}`;
  if (inv[key]) return inv[key];
  const fyKey = fyOf(month);
  const n = (fy[fyKey] || 0) + 1;
  return `${fyKey}-${String(n).padStart(3, '0')}`;
}

export function custLines(c) {
  if (!c) return [];
  const L = [];
  if (c.phone) L.push(`Mobile: ${c.phone}`);
  if (c.name2 || c.phone2) {
    L.push(`Secondary contact: ${[c.name2, c.phone2].filter(Boolean).join(' - ')}`);
  }
  if (c.addr) L.push(`Address: ${c.addr.replace(/\s*\n\s*/g, ', ')}`);
  return L;
}

export function totals(c, mo, entries = {}) {
  const t = { q: {}, a: {}, days: [] };
  S.forEach((s) => {
    t.q[s[0]] = 0;
    t.a[s[0]] = 0;
  });
  if (!c) {
    t.qty = 0;
    t.amt = 0;
    return t;
  }

  monthDays(mo).forEach((d) => {
    const e = entries[d];
    if (e && S.some((s) => +e[s[0]] > 0)) {
      t.days.push(d);
      S.forEach((s) => {
        const q = +e[s[0]] || 0;
        t.q[s[0]] += q;
        t.a[s[0]] += q * rt(c, e, s[0], d, entries);
      });
    }
  });

  t.qty = S.reduce((a, s) => a + t.q[s[0]], 0);
  t.amt = S.reduce((a, s) => a + t.a[s[0]], 0);
  return t;
}

export function paidFor(c, mo, pay = [], excludeId = null) {
  if (!c) return 0;
  return pay
    .filter((p) => p.cid === c.id && p.mo === mo && p.id !== excludeId)
    .reduce((a, p) => a + p.amt, 0);
}

export function monthsOf(c, entries = {}, pay = []) {
  if (!c) return [];
  const st = new Set();
  Object.keys(entries).forEach((d) => {
    if (S.some((s) => +entries[d][s[0]] > 0)) st.add(d.slice(0, 7));
  });
  pay
    .filter((p) => p.cid === c.id && p.mo)
    .forEach((p) => st.add(p.mo));
  return [...st].sort().reverse();
}
