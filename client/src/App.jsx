// CLIENT FILE - INCOME EDIT/DELETE: replace client/src/App.jsx only. Never paste into index.js.
import { useEffect, useRef, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const API = 'http://localhost:5000/api/expenses';
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const emptyForm = () => ({ amount: '', category: 'Food', date: today(), note: '' });
const money = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR'
}).format(value);

const dashboardStyles = `.el-auth-page{display:grid;place-items:center;padding:30px 20px;min-height:100vh;background:linear-gradient(135deg,#674b61 0%,#493546 45%,#faf8f9 45%)}.el-auth-card{width:100%;max-width:460px;background:white;padding:30px;border-radius:14px;border:1px solid #e8e0e5;box-shadow:0 14px 45px #35213122}.el-auth-brand{font-size:28px;color:#67405d}.el-auth-card h1{margin:24px 0 8px}.el-auth-card label{display:block;font-size:13px;margin:18px 0 6px}.el-auth-card input{width:100%;min-height:46px;padding:10px;border:1px solid #dcd1d9;border-radius:7px;background:white;color:#252036}.el-auth-card small{display:block;color:#7c7182;font-size:11px;margin-top:8px}.el-auth-card .el-save{margin-top:22px}.el-auth-switch{background:none;border:0;color:#79526e;width:100%;margin-top:12px}.el-auth-note{font-size:11px;color:#7c7182;margin:22px 0 0}.el-account-bar{background:#f3eaf0;border-bottom:1px solid #dfd1dc;padding:10px 28px;display:flex;gap:15px;align-items:center;justify-content:flex-end;flex-wrap:wrap;font:12px Arial;color:#67405d}.el-account-bar span{overflow-wrap:anywhere;min-width:0}.el-account-bar .el-btn{min-height:40px}@media(max-width:760px){.el-auth-card{padding:24px}.el-account-bar{padding:10px 20px;justify-content:space-between}}
.el-chart-frame{overflow:hidden;width:100%;min-width:0;height:260px;margin-top:12px}.el-category-chart{overflow:hidden;width:100%;min-width:0;margin-top:12px}.el .recharts-wrapper:focus-visible{outline:3px solid #d7adc5;outline-offset:2px}@media(max-width:760px){.el-chart-frame{height:240px}}
.el-budget-panel{margin-top:16px}.el-budget-form{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:12px;align-items:end;margin-top:12px}.el-budget-form label{display:block;font-size:12px;margin-bottom:6px;color:#675a6c}.el-budget-form input,.el-budget-form select{width:100%;min-width:0;min-height:44px;border:1px solid #dcd1d9;border-radius:6px;padding:9px;background:white;color:#252036;font:inherit}.el-budget-save{background:#79526e;color:white}.el-budget-message{margin:10px 0;color:#67405d;font-size:12px}.el-budget-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.el-budget-card{border:1px solid #e8e0e5;border-radius:9px;padding:16px;min-width:0}.el-budget-card-head{display:flex;align-items:center;gap:14px;margin-bottom:12px}.el-budget-card h3{font-size:14px;margin:0 0 4px}.el-budget-card strong{font-size:12px}.el-budget-ring{width:76px;height:76px;border-radius:50%;display:grid;place-items:center;flex-shrink:0}.el-budget-ring span{background:white;width:59px;height:59px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;color:#252036}.el-budget-detail{font-size:12px;color:#675a6c;overflow-wrap:anywhere}.el-panel .el-budget-alert{margin:10px 0 0;color:#7c3a2c;background:#fff3eb;padding:8px;border-radius:5px}.el-panel .el-budget-note{margin:14px 0 0}@media(max-width:1200px){.el-budget-form{grid-template-columns:1fr 1fr}}@media(max-width:760px){.el-budget-form,.el-budget-cards{grid-template-columns:1fr}.el-budget-ring{width:76px;height:76px}}
.el-type-switch{display:flex;gap:10px;margin:0 0 20px}.el-type-switch button{flex:1;font-size:14px!important}.el-left h2{color:#fff}.el-nav-links{flex-wrap:wrap}.el-summary strong{overflow-wrap:anywhere}
:root{font-family:Arial,Helvetica,sans-serif;color:#252036;background:#faf8f9;font-synthesis:none}*{box-sizing:border-box}body{margin:0;min-width:320px;display:block}#root{max-width:none;margin:0;padding:0;text-align:left;width:100%}.el{font-size:14px;line-height:1.5;min-height:100vh;background:#faf8f9}.el button,.el input,.el select{font:inherit}.el button{cursor:pointer;min-height:44px}.el button:disabled{opacity:.6;cursor:wait}.el a{color:inherit;text-decoration:none}.el-shell{display:grid;grid-template-columns:minmax(320px,36%) minmax(0,1fr);min-height:100vh}.el-left{background:linear-gradient(140deg,#674b61,#493546);padding:34px;color:#fff}.el-brand{font-size:28px;font-weight:400;letter-spacing:.4px}.el-brand span{display:inline-block;color:#eed7e3;margin-right:10px}.el-muted{color:#d9c8d4;font-size:12px}.el-left h2{font-size:24px;margin:24px 0 0}.el-left p{margin:4px 0 22px;color:#dccbd8}.el-rule{height:1px;background:#ffffff30;margin:22px 0}.el-field{margin-bottom:16px}.el-field label{display:block;font-size:12px;margin-bottom:7px}.el-field input,.el-field select{width:100%;min-height:44px;border:1px solid #ffffff35;border-radius:8px;padding:11px;background:#ffffff14;color:#fff}.el-field input::placeholder{color:#d2c0cd}.el-field select option{color:#252036;background:#fff}.el-field input[type=date]{color-scheme:dark}.el-field input[type=number]{background:#faf6f9;color:#493546;font-size:28px;font-weight:700;padding:12px}.el-field input[type=number]::placeholder{color:#9a8b98}.el-categories{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.el-category-btn{border:1px solid #ffffff30;background:#ffffff12;color:#fff;border-radius:8px;font-size:12px!important;padding:8px 4px}.el-category-btn[aria-pressed=true]{background:#c694b0;border-color:#c694b0}.el-btn{background:#fff;border:1px solid #ddd3dc;color:#67425e;border-radius:8px;padding:9px 14px}.el-save{width:100%;background:#dbb3cb;border:0;color:#362535;font-weight:700;border-radius:8px;padding:10px}.el fieldset{border:0;padding:0;margin:0;min-width:0}.el-status{margin-top:12px;overflow-wrap:anywhere}.el-recent-head{display:flex;justify-content:space-between;gap:12px;align-items:center}.el-left h3{font-size:16px;margin:0}.el-left a{font-size:12px;color:#e8d2e0}.el-mini-row{display:grid;grid-template-columns:32px minmax(0,1fr) auto;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid #ffffff20}.el-mini-icon{border-radius:50%;background:#ffffff15;padding:6px;text-align:center}.el-mini-row strong{font-size:12px;font-weight:400;overflow-wrap:anywhere}.el-mini-row small{display:block;font-size:11px;color:#cbb7c6}.el-right{padding:24px 28px;min-width:0}.el-nav{display:flex;align-items:center;justify-content:space-between;gap:14px;border-bottom:1px solid #e3dce1;padding-bottom:16px}.el-nav-links{display:flex;gap:24px;font-size:12px}.el-nav-links a:first-child{color:#68405c;font-weight:700}.el-demo{font-size:11px;color:#786977}.el-head{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:26px 0 20px}.el h1{font-size:28px;letter-spacing:-.7px;margin:0}.el-subtitle{color:#776d7f;margin:2px 0;font-size:13px}.el-summary{display:flex;gap:24px;flex-wrap:wrap}.el-summary strong{font-size:23px;color:#67405d;display:block}.el-summary small{font-size:11px;color:#807286}.el-panel{background:#fff;border:1px solid #e8e0e5;border-radius:10px;padding:18px;min-width:0}.el-panel h2{font-size:16px;margin:0}.el-panel p{color:#7c7182;font-size:12px;margin:2px 0 16px}.el-panel-head{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:flex-start}.el-chart-panel{margin-bottom:16px}.el-trend{width:100%;height:215px;display:block}.el-chart-values{display:flex;gap:10px;flex-wrap:wrap;font-size:11px;color:#706272;margin-top:8px}.el-chart-values span{background:#f5eff3;padding:5px 8px;border-radius:5px}.el-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px}.el-cat-row{margin:18px 0}.el-cat-label{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12px}.el-track{height:9px;background:#f1edf0;border-radius:3px;overflow:hidden;margin-top:8px}.el-fill{height:100%;background:#79526e}.el-insight{padding:15px 0;border-bottom:1px solid #eee7ec}.el-insight strong{font-size:22px;display:block;color:#67405d}.el-insight small{color:#807286}.el-table-panel{margin-top:16px}.el-search{padding:9px 12px;border:1px solid #dcd1d9;border-radius:6px;max-width:240px;width:100%;min-height:44px;background:#fff;color:#252036}.el-table-wrap{overflow-x:auto}.el table{width:100%;border-collapse:collapse;font-size:12px}.el th{background:#f6f1f4;text-align:left;font-weight:400;padding:10px;color:#675a6c}.el td{padding:12px 10px;border-bottom:1px solid #eee7ec;overflow-wrap:anywhere;max-width:200px}.el td:last-child,.el th:last-child{text-align:right}.el-tag{color:#724c67}.el-error{background:#fff0ee;color:#8c2525;padding:12px;border-radius:7px;border:1px solid #e6bfba}.el-empty{color:#877a88;font-size:13px;padding:18px 0}.el-foot{font-size:11px;color:#8a7e8d;margin-top:20px}.el input:focus,.el select:focus,.el button:focus-visible,.el a:focus-visible{outline:3px solid #d7adc5;outline-offset:2px}@media(max-width:1100px){.el-shell{grid-template-columns:340px minmax(0,1fr)}.el-left{padding:24px}.el-right{padding:20px}.el-grid{grid-template-columns:1fr}.el-categories{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:760px){.el-shell{display:block}.el-left{padding:24px}.el-right{padding:20px}.el-categories{grid-template-columns:repeat(4,minmax(0,1fr))}.el h1{font-size:25px}.el-nav{flex-wrap:wrap}.el-nav-links{gap:18px}.el table,.el tbody,.el tr,.el td{display:block}.el thead{display:none}.el tr{padding:10px 0;border-bottom:1px solid #e8e0e5}.el td{border:0;max-width:none;padding:4px 0;display:flex;justify-content:space-between;gap:16px;text-align:right}.el td:before{content:attr(data-label);text-align:left;color:#807286;flex-shrink:0}.el-table-wrap{overflow:visible}.el-search{max-width:100%}.el-summary{gap:20px}.el-trend{height:auto;min-height:90px}}@media(max-width:360px){.el-categories{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* Premium login layout. Dashboard and authentication behavior are unchanged. */
.el.el-auth-page{display:flex;align-items:center;justify-content:center;background:#eee8ed;padding:36px;min-height:100vh}
.el-auth-layout{display:grid;grid-template-columns:1.05fr 1fr;width:100%;max-width:1160px;min-height:690px;border:1px solid #ded3dc;border-radius:24px;overflow:hidden;box-shadow:0 22px 80px #3a26331a;background:#fff}
.el-auth-story{position:relative;overflow:hidden;background:#4c3448;padding:44px 46px;color:#f9f2f7;display:flex;flex-direction:column;justify-content:space-between;gap:28px}
.el-auth-story:after{content:'';position:absolute;width:400px;height:400px;border:1px solid #b28ca53b;border-radius:50%;right:-220px;top:60px;pointer-events:none}
.el-auth-wordmark{display:flex;align-items:center;gap:12px;font-size:23px;letter-spacing:-.5px;position:relative;z-index:1}
.el-auth-symbol{display:grid;grid-template-columns:repeat(3,4px);gap:4px;align-items:end;width:34px;height:34px;border:1px solid #d7adc54d;border-radius:10px;padding:8px}
.el-auth-symbol i{display:block;background:#e0b8d0;height:8px;border-radius:2px}.el-auth-symbol i:nth-child(2){height:15px}.el-auth-symbol i:nth-child(3){height:11px}
.el-auth-eyebrow{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#d5b3ca;margin-bottom:20px}
.el-auth-story h2{font:400 52px/1.1 Georgia,'Times New Roman',serif;letter-spacing:-1.7px;margin:0 0 20px;max-width:390px;color:#fff7fc}
.el-auth-story-copy{font-size:14px;line-height:1.8;color:#d9c8d4;max-width:330px;margin:0}
.el-auth-orbit{height:145px;position:relative;margin:30px 0 24px;display:flex;align-items:center;gap:10px;padding:20px 0}
.el-auth-orbit span{display:block;flex:1;background:#aa7b98;border-radius:8px 8px 3px 3px;align-self:flex-end;opacity:.9;border:1px solid #d5b3ca24}
.el-auth-orbit span:nth-child(1){height:34%}.el-auth-orbit span:nth-child(2){height:55%;background:#c79db7}.el-auth-orbit span:nth-child(3){height:43%}.el-auth-orbit span:nth-child(4){height:75%;background:#dab6cf}.el-auth-orbit span:nth-child(5){height:62%}.el-auth-orbit span:nth-child(6){height:92%;background:#f0d5e5}
.el-auth-story-tags{display:flex;flex-wrap:wrap;gap:8px}.el-auth-story-tags span{font-size:10px;letter-spacing:.4px;border:1px solid #ffffff26;padding:7px 10px;border-radius:30px;color:#e6d7e1}
.el-auth-story-foot{font-size:10px;color:#c1a8ba;display:flex;justify-content:space-between;gap:10px;border-top:1px solid #ffffff20;padding-top:18px}
.el-auth-layout .el-auth-card{max-width:none;box-shadow:none;border:0;border-radius:0;padding:50px 48px;display:flex;flex-direction:column;justify-content:center;min-width:0}
.el-auth-form-kicker{color:#8a6880;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1.7px;margin-bottom:12px}
.el-auth-layout .el-auth-card h1{font-size:32px;letter-spacing:-1px;margin:0 0 10px;line-height:1.2}.el-auth-layout .el-auth-card>.el-subtitle{line-height:1.7;max-width:350px}
.el-auth-layout .el-auth-card form{margin-top:14px}.el-auth-layout .el-auth-card label{font-size:12px;font-weight:700;color:#594552;margin-top:20px}
.el-auth-layout .el-auth-card input{background:#fcfafc;min-height:49px;padding:12px 14px;border:1px solid #ded3dc;border-radius:9px;transition:border-color .15s}
.el-auth-layout .el-auth-card .el-save{background:#6c4861;color:#fff;border-radius:9px;min-height:49px;margin-top:24px;font-size:13px;box-shadow:0 5px 14px #67405d20}
.el-auth-layout .el-auth-card .el-save:hover{background:#56384d}.el-auth-layout .el-auth-switch{font-size:12px;margin-top:12px;color:#6c4861}.el-auth-layout .el-auth-note{border-top:1px solid #eee7ec;padding-top:18px;line-height:1.7;margin-top:24px;font-size:10px}
.el-auth-card .el-auth-security{display:flex;align-items:center;gap:7px;color:#8b7585;font-size:10px;margin-top:14px}.el-auth-security span{width:6px;height:6px;background:#977089;border-radius:50%}
@media(max-width:900px){.el.el-auth-page{padding:24px}.el-auth-story{padding:34px 30px}.el-auth-story h2{font-size:43px}.el-auth-layout .el-auth-card{padding:36px 30px}.el-auth-layout{min-height:650px}}
@media(max-width:680px){.el.el-auth-page{padding:16px;align-items:flex-start}.el-auth-layout{grid-template-columns:1fr;min-height:0;border-radius:18px}.el-auth-story{padding:24px;gap:22px}.el-auth-wordmark{font-size:21px}.el-auth-story h2{font-size:34px;line-height:1.12;margin-bottom:10px;max-width:280px}.el-auth-eyebrow{margin-bottom:12px;font-size:9px}.el-auth-story-copy{font-size:12px;max-width:280px}.el-auth-orbit,.el-auth-story-tags,.el-auth-story-foot{display:none}.el-auth-layout .el-auth-card{padding:28px 24px}.el-auth-layout .el-auth-card h1{font-size:28px}.el-auth-layout .el-auth-card>.el-subtitle{font-size:12px}.el-auth-layout .el-auth-card form{margin-top:6px}}

`;

function Dashboard() {
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const [budgetMonth, setBudgetMonth] = useState(() => today().slice(0, 7));
  const [viewMonth, setViewMonth] = useState(() => today().slice(0, 7));
  const [budgetCategory, setBudgetCategory] = useState('Food');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [budgetReport, setBudgetReport] = useState(null);
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [budgetSaving, setBudgetSaving] = useState(false);
  const [budgetError, setBudgetError] = useState('');
  const [budgetMessage, setBudgetMessage] = useState('');
  const budgetRequest = useRef(0);
  const [entryType, setEntryType] = useState('expense');
  const [incomes, setIncomes] = useState([]);
  const [finance, setFinance] = useState(null);
  const [financeError, setFinanceError] = useState('');
  const [incomeError, setIncomeError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editForm, setEditForm] = useState({ amount: '', source: '', date: '', note: '' });
  const [incomeMessage, setIncomeMessage] = useState('');
  const [source, setSource] = useState('Allowance');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [expenses, setExpenses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsError, setAnalyticsError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');

  async function loadExpenses() {
    setLoading(true);
    setLoadError('');
    try {
      const response = await apiFetch(API);
      if (!response.ok) throw new Error('Could not load expenses.');
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Unexpected server response.');
      setExpenses(data);
    } catch {
      setLoadError('Cannot load expenses. Check that the backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }

  async function loadAnalytics() {
    setAnalyticsError('');
    try {
      const response = await apiFetch('http://localhost:5000/api/analytics');
      if (!response.ok) throw new Error('Could not load analytics.');
      const data = await response.json();
      if (!data.summary || !Array.isArray(data.categories)) {
        throw new Error('Unexpected analytics response.');
      }
      setAnalytics(data);
    } catch {
      setAnalytics(null);
      setAnalyticsError('Cannot load analytics. Check that the updated backend is running.');
    }
  }

  async function loadFinance(month = viewMonth) {
    setFinanceError('');
    try {
      const response = await apiFetch('http://localhost:5000/api/finance-summary?month=' + encodeURIComponent(month));
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (![data.income, data.expenses, data.balance, data.incomeCount, data.expenseCount].every(Number.isFinite)) throw new Error();
      setFinance(data);
    } catch {
      setFinance(null);
      setFinanceError('Cannot load income and balance. Check the updated backend, then refresh.');
    }
  }

  async function loadIncomes() {
    setIncomeError('');
    try {
      const response = await apiFetch('http://localhost:5000/api/incomes');
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error();
      setIncomes(data);
    } catch {
      setIncomes([]);
      setIncomeError('Cannot load income history. Check the backend and refresh.');
    }
  }

  function chooseType(type) {
    setEntryType(type);
    setForm(emptyForm());
    setSource('Allowance');
    setMessage('');
  }

  async function loadBudgets(month) {
    const requestId = ++budgetRequest.current;
    setBudgetError('');
    setBudgetLoading(true);
    setBudgetReport(null);
    try {
      const response = await apiFetch('http://localhost:5000/api/budgets?month=' + encodeURIComponent(month));
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.budgets) || data.month !== month) throw new Error();
      if (requestId === budgetRequest.current) setBudgetReport(data);
    } catch {
      if (requestId === budgetRequest.current) setBudgetError('Could not load budgets. Choose a valid month and check the backend.');
    } finally {
      if (requestId === budgetRequest.current) setBudgetLoading(false);
    }
  }

  async function saveBudget(event) {
    event.preventDefault();
    if (budgetSaving) return;
    const limit = Number(budgetLimit);
    if (!Number.isFinite(limit) || limit <= 0 || !Number.isSafeInteger(Math.round(limit * 100)) ||
      Math.abs(limit * 100 - Math.round(limit * 100)) > 0.000001) {
      setBudgetMessage('Enter a positive limit with a maximum of 2 decimal places.');
      return;
    }
    setBudgetSaving(true);
    setBudgetMessage('');
    try {
      const response = await apiFetch('http://localhost:5000/api/budgets', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: budgetMonth, category: budgetCategory, limit })
      });
      const data = await response.json();
      if (!response.ok) { setBudgetMessage(data.error || 'Could not save budget.'); return; }
      setBudgetLimit('');
      setBudgetMessage('Budget saved. An existing limit for the same month and category is updated.');
      await loadBudgets(budgetMonth);
    } catch {
      setBudgetMessage('Save could not be confirmed. Refresh budgets and check the saved limit before retrying.');
    } finally {
      setBudgetSaving(false);
    }
  }

  useEffect(() => { loadBudgets(budgetMonth); }, [budgetMonth]);

  async function exportCsv() {
    if (exporting) return;
    setExporting(true);
    setExportMessage('');
    try {
      const response = await apiFetch('http://localhost:5000/api/export.csv', { cache: 'no-store' });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/csv')) throw new Error();
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ExpenseLens-all-transactions.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setExportMessage('CSV download requested. Check your browser downloads. Includes all saved income and expenses, not just the latest 100.');
    } catch {
      setExportMessage('CSV download failed. Check that the updated backend is running, then try again.');
    } finally {
      setExporting(false);
    }
  }

  async function refreshAll() {
    await Promise.all([loadExpenses(), loadAnalytics(), loadFinance(), loadIncomes(), loadBudgets(budgetMonth)]);
  }

  useEffect(() => { refreshAll(); }, []);

  // Edit income: Edit button opens the row for changes.
  function startEdit(income) {
    setEditingId(income._id);
    setEditForm({ amount: String(income.amount), source: income.source, date: income.date.slice(0, 10), note: income.note || '' });
    setIncomeMessage('');
  }

  function cancelEdit() {
    setEditingId('');
    setIncomeMessage('');
  }

  function changeEdit(event) {
    setEditForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  }

  // Save the changed income to the backend.
  async function saveEdit(id) {
    const amount = Number(editForm.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setIncomeMessage('Enter an amount greater than zero.');
      return;
    }
    if (!editForm.source.trim()) {
      setIncomeMessage('Enter an income source.');
      return;
    }
    try {
      const response = await apiFetch('http://localhost:5000/api/incomes/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, source: editForm.source, date: editForm.date, note: editForm.note })
      });
      const data = await response.json();
      if (!response.ok) {
        setIncomeMessage(data.error || 'Could not update income.');
        return;
      }
      setEditingId('');
      setIncomeMessage('Income updated!');
      await refreshAll();
    } catch {
      setIncomeMessage('Update could not be confirmed. Refresh and check the list.');
    }
  }

  // Delete one income after asking for confirmation.
  async function deleteIncome(id) {
    if (!window.confirm('Delete this income? This cannot be undone.')) return;
    try {
      const response = await apiFetch('http://localhost:5000/api/incomes/' + id, { method: 'DELETE' });
      if (!response.ok) {
        setIncomeMessage('Could not delete income.');
        return;
      }
      setIncomeMessage('Income deleted.');
      await refreshAll();
    } catch {
      setIncomeMessage('Delete could not be confirmed. Refresh and check the list.');
    }
  }

  function change(event) {
    setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  }

  async function saveExpense(event) {
    event.preventDefault();
    if (saving) return;
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage('Enter an amount greater than zero.');
      return;
    }
    if (!Number.isSafeInteger(Math.round(amount * 100)) || Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001) {
      setMessage('Enter an amount with a maximum of 2 decimal places.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const response = await apiFetch(entryType === 'income' ? 'http://localhost:5000/api/incomes' : API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entryType === 'income'
          ? { amount, source, date: form.date, note: form.note } : { ...form, amount })
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || 'Could not save record.');
        return;
      }
      setForm(emptyForm());
      setMessage(entryType === 'income' ? 'Income saved!' : 'Expense saved!');
      await refreshAll();
    } catch {
      setMessage('Save could not be confirmed. Click Refresh dashboard and check the list before trying again.');
    } finally {
      setSaving(false);
    }
  }

  const monthly = analytics?.monthly || [];
  const topCategory = analytics?.categories?.[0];
  const visibleExpenses = expenses.filter((expense) =>
    `${expense.category} ${expense.note || ''} ${expense.date.slice(0, 10)}`.toLowerCase().includes(search.toLowerCase()));
  const monthLabel = (month) => new Intl.DateTimeFormat('en-IN', {
    month: 'short', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(month + '-01T00:00:00Z'));
  const icons = { Food: 'F', Travel: 'T', Bills: 'B', Shopping: 'S', Education: 'E', Health: 'H', Other: 'O' };

  return (
    <div className="el"><style>{dashboardStyles}</style>
      <div className="el-shell">
        <aside className="el-left" id="add-expense">
          <div className="el-brand"><span>◒</span>ExpenseLens</div>
          <div className="el-muted">Expense Tracker with Analytics</div>
          <div className="el-rule" />
          <h2>{entryType === 'income' ? 'Add income' : 'Add an expense'}</h2><p>Record fictional data for this demo.</p>
          <div className="el-type-switch" role="group" aria-label="Entry type">
            <button type="button" disabled={saving} className="el-category-btn" aria-pressed={entryType === 'expense'} onClick={() => chooseType('expense')}>Expense</button>
            <button type="button" disabled={saving} className="el-category-btn" aria-pressed={entryType === 'income'} onClick={() => chooseType('income')}>Income</button>
          </div>
          <form onSubmit={saveExpense}><fieldset disabled={saving}>
            <div className="el-field"><label htmlFor="amount">Amount (INR)</label>
              <input id="amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" value={form.amount} onChange={change} /></div>
            {entryType === 'income' ? <div className="el-field"><label htmlFor="source">Income source</label>
              <select id="source" value={source} onChange={(event) => setSource(event.target.value)}>
                {['Allowance', 'Salary', 'Freelance', 'Gift', 'Other'].map((item) => <option key={item}>{item}</option>)}
              </select></div> : <div className="el-field"><label id="category-label">Category</label>
              <div className="el-categories" role="group" aria-labelledby="category-label">
                {['Food', 'Travel', 'Bills', 'Shopping', 'Education', 'Health', 'Other'].map((category) =>
                  <button type="button" className="el-category-btn" key={category} aria-pressed={form.category === category}
                    onClick={() => setForm((old) => ({ ...old, category }))}>{category}</button>)}
              </div></div>}
            <div className="el-field"><label htmlFor="date">Date</label><input id="date" name="date" type="date" required value={form.date} onChange={change} /></div>
            <div className="el-field"><label htmlFor="note">Description (optional)</label><input id="note" name="note" maxLength={500} placeholder={entryType === 'income' ? 'What was this income for?' : 'What did you spend on?'} value={form.note} onChange={change} /></div>
            <button type="submit" className="el-save">{saving ? 'Saving...' : entryType === 'income' ? '+ Save income' : '+ Save expense'}</button>
          </fieldset></form>
          <div className="el-status" role="status" aria-live="polite">{message}</div>
          <div className="el-rule" />
          <div className="el-recent-head"><h3>Recent expenses</h3><a href="#transactions">View loaded expenses →</a></div>
          {loadError && <div className="el-error" role="alert">{loadError}</div>}
          {loading && <div className="el-muted">Loading expenses...</div>}
          {!loading && !loadError && expenses.length === 0 && <div className="el-muted">No expenses yet.</div>}
          {expenses.slice(0, 5).map((expense) => <div className="el-mini-row" key={expense._id}>
            <span className="el-mini-icon" aria-hidden="true">{icons[expense.category] || 'O'}</span>
            <div><strong>{expense.note || expense.category}</strong><small>{expense.date.slice(0, 10)}</small></div>
            <strong>{money(expense.amount)}</strong>
          </div>)}
          <div className="el-rule" /><div className="el-muted">Academic demo. Fictional data only. Records are private to your signed-in account.</div>
        </aside>
        <main className="el-right" id="overview">
          <nav className="el-nav" aria-label="Workspace sections"><div className="el-nav-links"><a href="#overview">Overview</a><a href="#transactions">History</a><a href="#analytics">Analytics</a><a href="#income-history">Income</a><a href="#budgets">Budgets</a></div><span className="el-demo">Local demo · INR</span></nav>
          <header className="el-head"><div><h1>Financial overview</h1><p className="el-subtitle">Income and expenses, recorded in one place</p></div>
            <div><label htmlFor="view-month" className="el-subtitle" style={{display:'block',marginBottom:4,fontSize:11}}>Show month</label>
              <input id="view-month" type="month" min="1900-01" max="9998-12" required value={viewMonth} className="el-search" style={{maxWidth:170}}
                onChange={(event) => { const month = event.target.value; setViewMonth(month); loadFinance(month); }} /></div>
            <div className="el-summary">
              <div><strong>{finance ? money(finance.income) : '-'}</strong><small>Total income · {viewMonth ? monthLabel(viewMonth) : 'all time'}</small></div>
              <div><strong>{finance ? money(finance.expenses) : '-'}</strong><small>Total expenses · {viewMonth ? monthLabel(viewMonth) : 'all time'}</small></div>
              <div><strong>{finance ? money(finance.balance) : '-'}</strong><small>Balance · {viewMonth ? monthLabel(viewMonth) : 'all time'}</small></div>
            </div>
          </header>
          <p className="el-subtitle" style={{marginBottom:16}}>Recorded balance = income minus expenses. This is not a bank balance.
            {finance && ` ${finance.incomeCount} income record(s), ${finance.expenseCount} expense record(s).`}</p>
          <section className="el-panel" aria-labelledby="export-title" style={{marginBottom:16}}>
            <div className="el-panel-head"><div><h2 id="export-title">Export transactions</h2><p>All saved income and expenses in one CSV. Amounts are positive; the Type column identifies income or expense.</p></div>
              <button type="button" className="el-btn" onClick={exportCsv} disabled={exporting}>{exporting ? 'Preparing CSV...' : 'Download CSV'}</button></div>
            {exportMessage && <div role="status" aria-live="polite" className="el-budget-message">{exportMessage}</div>}
          </section>
          {financeError && <p className="el-error" role="alert">{financeError}</p>}
          {analyticsError && <p className="el-error" role="alert">{analyticsError}</p>}
          <section className="el-panel el-chart-panel" id="analytics" aria-labelledby="trend-title">
            <div className="el-panel-head"><div><h2 id="trend-title">Spending trend</h2><p>Monthly totals · latest 12 months with recorded expenses</p></div>
              <button className="el-btn" onClick={refreshAll} disabled={loading || saving}>{loading ? 'Refreshing...' : 'Refresh dashboard'}</button></div>
            {!analytics && !analyticsError && <div className="el-empty">Loading analytics...</div>}
            {analytics && !Array.isArray(analytics.monthly) && <div className="el-error">Monthly data unavailable. Check the backend.</div>}
            {analytics && monthly.length === 0 && <div className="el-empty">Add an expense to start your spending history.</div>}
            {monthly.length > 0 && <>
              <div className="el-chart-frame" role="group" aria-label="Monthly expense chart in INR. Exact totals follow the chart.">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <AreaChart data={monthly} margin={{top:15,right:15,bottom:5,left:0}} accessibilityLayer>
                    <CartesianGrid stroke="#eee7ec" vertical={false} />
                    <XAxis dataKey="month" tickFormatter={monthLabel} tick={{fontSize:11,fill:'#7c7182'}} tickLine={false} axisLine={false} minTickGap={25} />
                    <YAxis width={65} tick={{fontSize:11,fill:'#7c7182'}} tickLine={false} axisLine={false} domain={[0,'auto']} tickFormatter={(value) => new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1}).format(value)} />
                    <Tooltip formatter={(value) => [money(Number(value)), 'Expenses']} labelFormatter={monthLabel} contentStyle={{borderRadius:8,border:'1px solid #ddd3dc',fontSize:12}} />
                    <Area type="linear" dataKey="total" name="Expenses" stroke="#79526e" fill="#eee1e9" strokeWidth={3} dot={{r:4,fill:'#79526e'}} activeDot={{r:6}} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="el-chart-values">{monthly.map((item) => <span key={item.month}>{monthLabel(item.month)}: <strong>{money(item.total)}</strong></span>)}</div>
            </>}
          </section>
          <div className="el-grid">
            <section className="el-panel"><h2>Category breakdown</h2><p>Total spending by category · all time</p>
              {analytics?.categories.length === 0 && <div className="el-empty">No category data yet.</div>}
              {analytics && analytics.categories.length > 0 && <div className="el-category-chart" style={{height:Math.max(160, analytics.categories.length * 46 + 30)}} role="group" aria-label="Expense totals by category in INR. Exact totals follow the chart.">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart data={analytics.categories} layout="vertical" margin={{top:5,right:16,bottom:5,left:0}} accessibilityLayer>
                    <CartesianGrid stroke="#eee7ec" horizontal={false} />
                    <XAxis type="number" tick={{fontSize:11,fill:'#7c7182'}} tickLine={false} axisLine={false} tickFormatter={(value) => new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1}).format(value)} />
                    <YAxis type="category" dataKey="category" width={82} tick={{fontSize:11,fill:'#675a6c'}} tickLine={false} axisLine={false} />
                    <Tooltip formatter={(value) => [money(Number(value)), 'Expenses']} cursor={{fill:'#faf5f8'}} contentStyle={{borderRadius:8,border:'1px solid #ddd3dc',fontSize:12}} />
                    <Bar dataKey="total" name="Expenses" fill="#79526e" radius={[0,5,5,0]} maxBarSize={28} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>}
              {analytics?.categories.map((item) => {const percentage = analytics.summary.total > 0 ? item.total/analytics.summary.total*100 : 0;
                return <div className="el-cat-row" key={item.category}><div className="el-cat-label"><strong>{item.category}</strong><span>{money(item.total)} · {percentage.toFixed(1)}%</span></div>
                </div>;})}
            </section>
            <section className="el-panel"><h2>Spending insights</h2><p>Calculated from saved expenses</p>
              <div className="el-insight"><small>Average expense</small><strong>{analytics ? money(analytics.summary.count ? analytics.summary.total/analytics.summary.count : 0) : '-'}</strong></div>
              <div className="el-insight"><small>Highest-spend category</small><strong>{topCategory?.category || (analytics ? 'None yet' : '-')}</strong><small>{topCategory ? money(topCategory.total) : 'No recorded spending'}</small></div>
              <p style={{marginTop:16}}>Small steps make big progress. Track, learn, spend smarter.</p>
            </section>
          </div>
          <section className="el-panel el-budget-panel" id="budgets" aria-labelledby="budget-title">
            <div className="el-panel-head"><div><h2 id="budget-title">Monthly budgets</h2><p>Set category limits. Track expense spending for the selected month.</p></div>
              <button type="button" className="el-btn" onClick={() => loadBudgets(budgetMonth)} disabled={budgetLoading || budgetSaving}>Refresh budgets</button></div>
            <form onSubmit={saveBudget}><fieldset disabled={budgetSaving}><div className="el-budget-form">
              <div><label htmlFor="budget-month">Budget month</label><input id="budget-month" type="month" min="1900-01" max="9998-12" required value={budgetMonth}
                onChange={(event) => { setBudgetMonth(event.target.value); setBudgetMessage(''); }} /></div>
              <div><label htmlFor="budget-category">Budget category</label><select id="budget-category" value={budgetCategory} onChange={(event) => setBudgetCategory(event.target.value)}>
                {['Food', 'Travel', 'Bills', 'Shopping', 'Education', 'Health', 'Other'].map((item) => <option key={item}>{item}</option>)}</select></div>
              <div><label htmlFor="budget-limit">Limit (INR)</label><input id="budget-limit" type="number" min="0.01" step="0.01" required placeholder="e.g. 1000" value={budgetLimit} onChange={(event) => setBudgetLimit(event.target.value)} /></div>
              <button type="submit" className="el-btn el-budget-save">{budgetSaving ? 'Saving...' : 'Save budget'}</button>
            </div></fieldset></form>
            <div role="status" aria-live="polite" className="el-budget-message">{budgetMessage}</div>
            {budgetError && <p className="el-error" role="alert">{budgetError}</p>}
            {budgetLoading && <div className="el-empty">Loading selected month...</div>}
            {budgetReport?.month === budgetMonth && !budgetLoading && <>
              {budgetReport.budgets.length === 0 && <div className="el-empty">No saved budgets for {budgetMonth}. Add a category limit above.</div>}
              <div className="el-budget-cards">{budgetReport.budgets.map((budget) => {
                const color = budget.status === 'over' ? '#a82c41' : budget.status === 'within' ? '#79526e' : '#936018';
                const label = { within: 'Within budget', warning: 'Near limit', reached: 'Limit reached', over: 'Over budget' }[budget.status];
                return <article className="el-budget-card" key={budget.category}>
                  <div className="el-budget-card-head"><div className="el-budget-ring" aria-hidden="true" style={{background: `conic-gradient(${color} ${Math.min(100,Math.max(0,budget.percentage))}%, #eee7ec 0)`}}><span>{budget.percentage.toFixed(1)}%</span></div>
                    <div><h3>{budget.category}</h3><strong style={{color}}>{label}</strong></div></div>
                  <div className="el-budget-detail">{money(budget.spent)} spent / {money(budget.limit)} limit</div>
                  <div className="el-budget-detail">{budget.remaining >= 0 ? `${money(budget.remaining)} remaining` : `${money(Math.abs(budget.remaining))} over limit`}</div>
                  {budget.status !== 'within' && <p className="el-budget-alert" role="status">{budget.category}: {budget.status === 'over' ? 'spending is above the saved limit.' : budget.status === 'reached' ? 'you have used the full limit.' : 'you have used at least 80% of the limit.'}</p>}
                </article>;
              })}</div>
            </>}
            <p className="el-budget-note">In-app warnings begin at 80%. Income does not reduce budget spending. Limits are saved per month and category.</p>
          </section>
          <section className="el-panel el-table-panel" id="transactions"><div className="el-panel-head"><div><h2>Latest transactions</h2><p>Search within the latest 100 expenses</p></div>
            <input className="el-search" aria-label="Search recent expenses" placeholder="Search category, note or date" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
            {loadError && <div className="el-error" role="alert">{loadError}</div>}
            {loading && <div className="el-empty">Loading expenses...</div>}
            {!loading && !loadError && visibleExpenses.length === 0 && <div className="el-empty">{expenses.length ? 'No matching expenses.' : 'No expenses yet.'}</div>}
            <div className="el-table-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead>
              <tbody>{visibleExpenses.map((expense) => <tr key={expense._id}><td data-label="Date">{expense.date.slice(0,10)}</td><td data-label="Description">{expense.note || '-'}</td><td data-label="Category"><span className="el-tag">{expense.category}</span></td><td data-label="Amount"><strong>{money(expense.amount)}</strong></td></tr>)}</tbody>
            </table></div>
          </section>
          <section className="el-panel el-table-panel" id="income-history">
            <h2>Income history</h2><p>Latest 100 saved income records · newest first</p>
            {incomeError && <div className="el-error" role="alert">{incomeError}</div>}
            {incomeMessage && <p className="el-subtitle" role="status">{incomeMessage}</p>}
            {!incomeError && incomes.length === 0 && <div className="el-empty">No income loaded yet. Use the Income option to add a fictional record.</div>}
            <div className="el-table-wrap"><table><thead><tr><th>Date</th><th>Source</th><th>Description</th><th>Amount</th><th>Actions</th></tr></thead>
              <tbody>{incomes.map((income) => editingId === income._id ? <tr key={income._id}>
                <td data-label="Date"><input type="date" name="date" value={editForm.date} onChange={changeEdit} /></td>
                <td data-label="Source"><input name="source" maxLength={50} value={editForm.source} onChange={changeEdit} /></td>
                <td data-label="Description"><input name="note" maxLength={500} value={editForm.note} onChange={changeEdit} /></td>
                <td data-label="Amount"><input name="amount" type="number" min="0" step="0.01" value={editForm.amount} onChange={changeEdit} /></td>
                <td data-label="Actions"><button type="button" onClick={() => saveEdit(income._id)}>Save</button> <button type="button" onClick={cancelEdit}>Cancel</button></td>
              </tr> : <tr key={income._id}>
                <td data-label="Date">{income.date.slice(0,10)}</td><td data-label="Source">{income.source}</td>
                <td data-label="Description">{income.note || '-'}</td><td data-label="Amount"><strong>{money(income.amount)}</strong></td>
                <td data-label="Actions"><button type="button" onClick={() => startEdit(income)}>Edit</button> <button type="button" onClick={() => deleteIncome(income._id)}>Delete</button></td>
              </tr>)}</tbody></table></div>
          </section>
          <footer className="el-foot">Expense Tracker with Analytics · Local development demo · Fictional data only</footer>
        </main>
      </div>
    </div>
  );
}

const AUTH_BASE = 'http://localhost:5000/api/auth';
async function apiFetch(url, options = {}) {
  const response = await fetch(url, { ...options, credentials: 'include' });
  if (response.status === 401) window.dispatchEvent(new Event('expenselens-session-ended'));
  return response;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sessionError, setSessionError] = useState(false);
  const checkId = useRef(0);

  async function checkSession() {
    const id = ++checkId.current;
    setChecking(true);
    setSessionError(false);
    try {
      const response = await fetch(AUTH_BASE + '/me', { credentials: 'include', cache: 'no-store' });
      if (id !== checkId.current) return;
      if (response.status === 401) { setUser(null); return; }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (typeof data.user?.id !== 'string') throw new Error();
      if (id === checkId.current) { setUser(data.user); setError(''); }
    } catch {
      if (id === checkId.current) { setUser(null); setSessionError(true); setError('Cannot check your session. Check that the backend is running.'); }
    } finally {
      if (id === checkId.current) setChecking(false);
    }
  }
  useEffect(() => {
    checkSession();
    const expired = () => { ++checkId.current; setUser(null); setChecking(false); setMode('login'); setPassword(''); setError('Session ended. Please log in again.'); };
    const visible = () => { if (document.visibilityState === 'visible') checkSession(); };
    window.addEventListener('expenselens-session-ended', expired);
    document.addEventListener('visibilitychange', visible);
    return () => {
      ++checkId.current;
      window.removeEventListener('expenselens-session-ended', expired);
      document.removeEventListener('visibilitychange', visible);
    };
  }, []);

  async function submitAuth(event) {
    event.preventDefault();
    if (busy) return;
    ++checkId.current;
    setBusy(true); setError('');
    try {
      const response = await fetch(AUTH_BASE + '/' + mode, { method:'POST', credentials:'include',
        headers:{'Content-Type':'application/json'}, body:JSON.stringify({email,password}) });
      const data = await response.json();
      if (!response.ok) { setError(data.error || 'Could not sign in.'); return; }
      if (typeof data.user?.id !== 'string') throw new Error();
      setPassword(''); setUser(data.user); setSessionError(false);
    } catch {
      setError('Could not confirm sign-in. Check the backend, then try logging in.');
    } finally { setBusy(false); }
  }
  async function logout() {
    if (busy) return;
    ++checkId.current;
    setBusy(true); setError('');
    try {
      const response = await fetch(AUTH_BASE + '/logout', { method:'POST', credentials:'include' });
      if (!response.ok && response.status !== 401) throw new Error();
      setUser(null); setPassword(''); setMode('login');
    } catch { setError('Logout failed. Check the backend and try again before leaving this browser.'); }
    finally { setBusy(false); }
  }
  if (checking) return <div className="el el-auth-page"><style>{dashboardStyles}</style><main className="el-auth-card" role="status">Checking your session...</main></div>;
  if (user) return <div><style>{dashboardStyles}</style><div className="el-account-bar"><span>Signed in: {user.email}</span><button className="el-btn" onClick={logout} disabled={busy}>{busy ? 'Signing out...' : 'Log out'}</button>{error && <span role="alert">{error}</span>}</div><Dashboard key={user.id} /></div>;
  return <div className="el el-auth-page"><style>{dashboardStyles}</style><div className="el-auth-layout">
    <aside className="el-auth-story" aria-label="About ExpenseLens">
      <div className="el-auth-wordmark"><span className="el-auth-symbol" aria-hidden="true"><i/><i/><i/></span>ExpenseLens</div>
      <div><div className="el-auth-eyebrow">Expense Tracker with Analytics</div><h2>A clearer view.<br/>A calmer routine.</h2>
        <p className="el-auth-story-copy">Keep your income, spending and monthly limits together. Make room for better decisions.</p>
        <div className="el-auth-orbit" aria-hidden="true"><span/><span/><span/><span/><span/><span/></div>
        <div className="el-auth-story-tags"><span>Income &amp; expenses</span><span>Monthly budgets</span><span>Spending analytics</span></div>
      </div>
      <div className="el-auth-story-foot"><span>Your everyday money workspace</span><span>Academic edition</span></div>
    </aside>
    <main className="el-auth-card">
    <div className="el-auth-form-kicker">Your personal workspace</div>
    <h1>{mode === 'register' ? 'Create your account' : 'Welcome back'}</h1>
    <p className="el-subtitle">{mode === 'register' ? 'New accounts start empty. Existing unassigned demo data stays saved separately.' : 'Log in to view your own income, expenses and budgets.'}</p>
    {sessionError ? <button type="button" className="el-btn" onClick={checkSession}>Retry connection</button> : <>
      <form onSubmit={submitAuth}><fieldset disabled={busy}>
        <label htmlFor="auth-email">Email</label><input id="auth-email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event)=>setEmail(event.target.value)} />
        <label htmlFor="auth-password">Password</label><input id="auth-password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required minLength={10} maxLength={256} value={password} onChange={(event)=>setPassword(event.target.value)} />
        <small>At least 10 characters. Use a password you do not use elsewhere.</small>
        <button className="el-save" type="submit">{busy ? 'Please wait...' : mode === 'register' ? 'Create account' : 'Log in'}</button>
      </fieldset></form>
      <button className="el-auth-switch" type="button" disabled={busy} onClick={()=>{setMode(mode==='register'?'login':'register');setPassword('');setError('');}}>{mode === 'register' ? 'Already registered? Log in' : 'New here? Create an account'}</button>
    </>}
    {error && <p className="el-error" role="alert">{error}</p>}
    <div className="el-auth-security"><span aria-hidden="true"/>Account-based access to your records</div>
    <p className="el-auth-note">Local academic demo. Enter your password only here, not in chat or screenshots. Password reset is not available yet.</p>
  </main></div></div>;
}

