import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Snackbar,
  Typography,
  CssBaseline,
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { api } from './api/client.js';
import Header from './components/Header.jsx';
import BottomNav, { DesktopTabs } from './components/BottomNav.jsx';
import DailyEntryTab from './components/DailyEntryTab.jsx';
import DayEntrySheet from './components/DayEntrySheet.jsx';
import SummaryTab from './components/SummaryTab.jsx';
import InvoicePreviewSheet from './components/InvoicePreviewSheet.jsx';
import PaymentsTab from './components/PaymentsTab.jsx';
import PaymentSheet from './components/PaymentSheet.jsx';
import CustomersTab from './components/CustomersTab.jsx';
import CustomerSheet from './components/CustomerSheet.jsx';
import { currentMonthStr } from './utils/calculations.js';
import {
  buildPdf,
  buildWorkbook,
  deliverBlob,
  fileNameFor,
  triggerDownload,
} from './utils/exports.js';
import { createAppTheme } from './theme.js';

function messageSeverity(text) {
  return /error|could not|failed|invalid|offline/i.test(text) ? 'error' : 'success';
}

function readInitialMode() {
  const saved = localStorage.getItem('presskart-theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [db, setDb] = useState({
    shop: { name: '', phone: '' },
    cur: null,
    customers: [],
    month: null,
    months: [],
    billedByMonth: {},
    entries: {},
    pay: [],
    inv: {},
    fy: {},
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('entry');
  const [month, setMonth] = useState(() => currentMonthStr());
  const [sheet, setSheet] = useState(null);
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState(readInitialMode);

  const theme = useMemo(() => createAppTheme(mode), [mode]);

  useEffect(() => {
    localStorage.setItem('presskart-theme', mode);
  }, [mode]);

  const loadState = useCallback(async (customerId, monthOverride) => {
    try {
      const data = await api.getState(customerId, monthOverride);
      setDb(data);
      if (data.month) setMonth(data.month);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load data from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);

  const currentCustomer = db.customers.find((c) => c.id === db.cur) || null;

  const handleToggleMode = () => setMode((m) => (m === 'dark' ? 'light' : 'dark'));

  const handleSelectCustomer = async (customerId) => {
    setMessage('');
    try {
      await api.setCurrentCustomer(customerId);
      await loadState(customerId, month);
    } catch (err) {
      setMessage(err.message || 'Could not select customer.');
    }
  };

  const handleChangeMonth = async (newMonth) => {
    if (!newMonth) return;
    setMessage('');
    setMonth(newMonth);
    try {
      await api.setCurrentMonth(newMonth);
    } catch (err) {
      setMessage(err.message || 'Could not save the selected month.');
    }
    await loadState(db.cur, newMonth);
  };

  const handleSelectTab = (nextTab) => {
    setMessage('');
    setTab(nextTab);
  };

  const handleSaveDay = async (date, payload) => {
    if (!currentCustomer) return;
    await api.saveDayEntry(currentCustomer.id, date, payload);
    setSheet(null);
    await loadState(currentCustomer.id, month);
  };

  const handleClearDay = async (date) => {
    if (!currentCustomer) return;
    await api.clearDayEntry(currentCustomer.id, date);
    setSheet(null);
    await loadState(currentCustomer.id, month);
  };

  const ensureAssignedInvoice = async () => {
    if (!currentCustomer) return '';
    const key = `${currentCustomer.id}|${month}`;
    if (db.inv[key]) return db.inv[key];

    const res = await api.assignInvoice(currentCustomer.id, month);
    setDb((prev) => ({
      ...prev,
      inv: { ...prev.inv, [key]: res.invoiceNo },
      fy: res.fy ? { ...prev.fy, [res.fy]: res.fyCount } : prev.fy,
    }));
    return res.invoiceNo;
  };

  const handleSharePdf = async () => {
    if (!currentCustomer) return;
    try {
      const invNo = await ensureAssignedInvoice();
      const doc = buildPdf({
        customer: currentCustomer,
        shop: db.shop,
        month,
        entries: db.entries,
        invNo,
      });
      const blob = doc.output('blob');
      const status = await deliverBlob(
        blob,
        fileNameFor(currentCustomer.name, month, 'pdf'),
        'application/pdf',
        month
      );
      if (status) setMessage(status);
    } catch (err) {
      setMessage(`Could not make PDF: ${err.message || err}`);
    }
  };

  const handleSavePdf = async () => {
    if (!currentCustomer) return;
    try {
      const invNo = await ensureAssignedInvoice();
      const doc = buildPdf({
        customer: currentCustomer,
        shop: db.shop,
        month,
        entries: db.entries,
        invNo,
      });
      const blob = doc.output('blob');
      triggerDownload(blob, fileNameFor(currentCustomer.name, month, 'pdf'));
      setMessage('File downloaded.');
    } catch (err) {
      setMessage(err.message || 'Save failed');
    }
  };

  const handleExportXlsx = async () => {
    if (!currentCustomer) return;
    const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    try {
      const invNo = await ensureAssignedInvoice();
      const wb = await buildWorkbook({
        customer: currentCustomer,
        shop: db.shop,
        month,
        entries: db.entries,
        pay: db.pay,
        invNo,
      });
      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type });
      const status = await deliverBlob(
        blob,
        fileNameFor(currentCustomer.name, month, 'xlsx'),
        type,
        month
      );
      if (status) setMessage(status);
    } catch (err) {
      setMessage(`Excel export failed: ${err.message || err}`);
    }
  };

  const handleSavePayment = async (id, payload) => {
    if (id) {
      await api.updatePayment(id, payload);
    } else {
      await api.createPayment(payload);
    }
    setSheet(null);
    await loadState(currentCustomer?.id, month);
  };

  const handleDeletePayment = async (id) => {
    await api.deletePayment(id);
    setSheet(null);
    await loadState(currentCustomer?.id, month);
  };

  const handleSaveShop = async (shopPayload) => {
    await api.updateShop(shopPayload);
    await loadState(currentCustomer?.id, month);
  };

  const handleSaveCustomer = async (id, payload) => {
    if (id) {
      await api.updateCustomer(id, payload);
      setSheet(null);
      await loadState(id, month);
    } else {
      const created = await api.createCustomer(payload);
      setSheet(null);
      await loadState(created.id, month);
    }
  };

  const handleDeleteCustomer = async (id) => {
    const res = await api.deleteCustomer(id);
    setSheet(null);
    await loadState(res.nextCustomerId, month);
  };

  const renderMain = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      );
    }
    if (error) {
      return (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => loadState(db.cur, month)}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      );
    }
    if (tab === 'cust') {
      return (
        <CustomersTab
          shop={db.shop}
          customers={db.customers}
          onSaveShop={handleSaveShop}
          onEditCustomer={(id) => setSheet({ type: 'customer', customerId: id })}
        />
      );
    }
    if (!currentCustomer) {
      return (
        <Card variant="outlined">
          <CardContent sx={{ textAlign: 'center', py: { xs: 5, sm: 8 }, px: { xs: 2, sm: 4 } }}>
            <Typography variant="overline" color="text.secondary">
              Welcome to PressKart
            </Typography>
            <Typography variant="h4" sx={{ mt: 1 }}>
              Set up your first customer
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1.5, mb: 3, mx: 'auto', maxWidth: 420 }}>
              Add a customer to start recording daily work, invoices and payments.
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => {
                setTab('cust');
                setSheet({ type: 'customer', customerId: null });
              }}
            >
              Add your first customer
            </Button>
          </CardContent>
        </Card>
      );
    }
    if (tab === 'entry') {
      return (
        <DailyEntryTab
          customer={currentCustomer}
          month={month}
          entries={db.entries}
          onOpenDay={(date) => setSheet({ type: 'day', date })}
        />
      );
    }
    if (tab === 'pay') {
      return (
        <PaymentsTab
          customer={currentCustomer}
          pay={db.pay}
          inv={db.inv}
          months={db.months}
          billedByMonth={db.billedByMonth}
          onOpenPay={(paymentId, initialMonth) =>
            setSheet({ type: 'payment', paymentId, initialMonth })
          }
        />
      );
    }
    return (
      <SummaryTab
        customer={currentCustomer}
        month={month}
        entries={db.entries}
        pay={db.pay}
        inv={db.inv}
        fy={db.fy}
        onPreview={() => {
          setMessage('');
          setSheet({ type: 'preview' });
        }}
        onSharePdf={handleSharePdf}
        onSavePdf={handleSavePdf}
        onExportXlsx={handleExportXlsx}
        onRecordPayment={() => setSheet({ type: 'payment', paymentId: null, initialMonth: month })}
      />
    );
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Header
        customers={db.customers}
        currentId={db.cur}
        month={month}
        onSelectCustomer={handleSelectCustomer}
        onChangeMonth={handleChangeMonth}
        mode={mode}
        onToggleMode={handleToggleMode}
      />

      <Container
        component="main"
        maxWidth="md"
        sx={{ py: { xs: 2, sm: 3 }, pb: { xs: 12, sm: 4 } }}
      >
        <DesktopTabs tab={tab} onSelectTab={handleSelectTab} />
        {renderMain()}
      </Container>

      <BottomNav tab={tab} onSelectTab={handleSelectTab} />

      {sheet?.type === 'day' && currentCustomer ? (
        <DayEntrySheet
          customer={currentCustomer}
          date={sheet.date}
          entries={db.entries}
          onClose={() => setSheet(null)}
          onSave={handleSaveDay}
          onClear={handleClearDay}
        />
      ) : null}

      {sheet?.type === 'preview' && currentCustomer ? (
        <InvoicePreviewSheet
          customer={currentCustomer}
          shop={db.shop}
          month={month}
          entries={db.entries}
          inv={db.inv}
          fy={db.fy}
          message={message}
          onClose={() => setSheet(null)}
          onSharePdf={handleSharePdf}
          onSavePdf={handleSavePdf}
        />
      ) : null}

      {sheet?.type === 'payment' && currentCustomer ? (
        <PaymentSheet
          customer={currentCustomer}
          month={month}
          pay={db.pay}
          inv={db.inv}
          months={db.months}
          billedByMonth={db.billedByMonth}
          paymentId={sheet.paymentId}
          initialMonth={sheet.initialMonth}
          onClose={() => setSheet(null)}
          onSave={handleSavePayment}
          onDelete={handleDeletePayment}
        />
      ) : null}

      {sheet?.type === 'customer' ? (
        <CustomerSheet
          customer={db.customers.find((c) => c.id === sheet.customerId) || null}
          onClose={() => setSheet(null)}
          onSave={handleSaveCustomer}
          onDelete={handleDeleteCustomer}
        />
      ) : null}

      <Snackbar
        open={Boolean(message)}
        autoHideDuration={4500}
        onClose={() => setMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ mb: { xs: 9, sm: 2 } }}
      >
        <Alert
          severity={messageSeverity(message)}
          variant="filled"
          onClose={() => setMessage('')}
          sx={{ width: '100%' }}
        >
          {message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}
