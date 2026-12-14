import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  createTransaction,
  deleteTransaction,
  getSummary,
  getTransactions,
  updateTransaction
} from '../services/api';

const initialForm = {
  type: 'expense',
  amount: '',
  category: 'Food',
  description: '',
  date: new Date().toISOString().slice(0, 10)
};

const currency = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2
});

function money(value) {
  return currency.format(Number(value || 0));
}

function monthLabel(value) {
  return new Date(value).toLocaleDateString(undefined, { month: 'short' });
}

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ monthly: [], categories: [], totals: { total_income: 0, total_expenses: 0 } });
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const user = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [transactionResponse, summaryResponse] = await Promise.all([getTransactions(), getSummary()]);
      setTransactions(transactionResponse.data);
      setSummary(summaryResponse.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load your financial data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const totals = summary.totals || { total_income: 0, total_expenses: 0 };
  const balance = Number(totals.total_income || 0) - Number(totals.total_expenses || 0);
  const visibleTransactions = transactions.filter(item => filter === 'all' || item.type === filter);
  const chartMax = Math.max(1, ...summary.monthly.map(item => Math.max(Number(item.total_income), Number(item.total_expenses))));

  function updateForm(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      type: item.type,
      amount: String(item.amount),
      category: item.category,
      description: item.description || '',
      date: String(item.date).slice(0, 10)
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ ...initialForm, date: new Date().toISOString().slice(0, 10) });
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateTransaction(editingId, form);
        toast.success('Transaction updated.');
      } else {
        await createTransaction(form);
        toast.success('Transaction added.');
      }
      resetForm();
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save this transaction.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!window.confirm('Delete this transaction? This action cannot be undone.')) return;
    try {
      await deleteTransaction(item.id);
      toast.success('Transaction deleted.');
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete this transaction.');
    }
  }

  return (
    <main className="dashboard-shell">
      <section className="welcome-row">
        <div>
          <span className="eyebrow">YOUR OVERVIEW</span>
          <h1>Good to see you{user.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1>
          <p className="muted">A simple snapshot of your personal finances.</p>
        </div>
        <span className="date-chip">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      </section>

      <section className="summary-grid" aria-label="Financial summary">
        <article className="summary-card balance-card">
          <span className="summary-label">TOTAL BALANCE</span>
          <strong>{money(balance)}</strong>
          <span className="summary-foot">Income minus expenses</span>
        </article>
        <article className="summary-card">
          <span className="summary-label">TOTAL INCOME</span>
          <strong className="positive">{money(totals.total_income)}</strong>
          <span className="summary-foot">All recorded income</span>
        </article>
        <article className="summary-card">
          <span className="summary-label">TOTAL EXPENSES</span>
          <strong className="negative">{money(totals.total_expenses)}</strong>
          <span className="summary-foot">All recorded expenses</span>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="panel transaction-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">{editingId ? 'UPDATE ENTRY' : 'QUICK ENTRY'}</span><h2>{editingId ? 'Edit transaction' : 'Add a transaction'}</h2></div>
          </div>
          <form onSubmit={submit} className="form-stack">
            <div className="segmented-control">
              <button type="button" className={form.type === 'expense' ? 'selected expense-selected' : ''} onClick={() => setForm(f => ({ ...f, type: 'expense' }))}>Expense</button>
              <button type="button" className={form.type === 'income' ? 'selected income-selected' : ''} onClick={() => setForm(f => ({ ...f, type: 'income' }))}>Income</button>
            </div>
            <label>Amount<input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={updateForm} placeholder="0.00" required /></label>
            <div className="form-two">
              <label>Category
                <select name="category" value={form.category} onChange={updateForm}>
                  {['Food', 'Housing', 'Transport', 'Health', 'Shopping', 'Education', 'Salary', 'Freelance', 'Utilities', 'Entertainment', 'Other'].map(option => <option key={option}>{option}</option>)}
                </select>
              </label>
              <label>Date<input name="date" type="date" value={form.date} onChange={updateForm} required /></label>
            </div>
            <label>Description <span className="optional">(optional)</span><input name="description" value={form.description} onChange={updateForm} placeholder="What was this for?" /></label>
            <div className="form-actions">
              <button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add transaction'}</button>
              {editingId && <button type="button" className="button button-ghost" onClick={resetForm}>Cancel</button>}
            </div>
          </form>
        </article>

        <article className="panel activity-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">CASH FLOW</span><h2>Monthly activity</h2></div>
            <span className="legend"><i className="legend-income" /> Income <i className="legend-expense" /> Expenses</span>
          </div>
          {summary.monthly.length === 0 ? (
            <div className="empty-chart"><span>↗</span><p>Your monthly activity will appear here after you add transactions.</p></div>
          ) : (
            <div className="chart-area">
              {summary.monthly.map(item => (
                <div className="chart-column" key={item.month_start}>
                  <div className="bar-pair">
                    <div className="bar income-bar" style={{ height: `${Math.max(3, Number(item.total_income) / chartMax * 100)}%` }} title={`Income: ${money(item.total_income)}`} />
                    <div className="bar expense-bar" style={{ height: `${Math.max(3, Number(item.total_expenses) / chartMax * 100)}%` }} title={`Expenses: ${money(item.total_expenses)}`} />
                  </div>
                  <span>{monthLabel(item.month_start)}</span>
                </div>
              ))}
            </div>
          )}
          <div className="chart-footnote">Last six months · Values shown in USD</div>
        </article>
      </section>

      <section className="panel transactions-panel">
        <div className="panel-heading transactions-heading">
          <div><span className="eyebrow">YOUR RECORDS</span><h2>Recent transactions</h2></div>
          <div className="filter-tabs">
            {['all', 'income', 'expense'].map(value => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value[0].toUpperCase() + value.slice(1)}</button>)}
          </div>
        </div>
        {loading ? <p className="empty-state">Loading your transactions…</p> : visibleTransactions.length === 0 ? (
          <p className="empty-state">No transactions here yet. Add your first entry above.</p>
        ) : (
          <div className="table-wrap">
            <table className="transactions-table">
              <thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th>Amount</th><th aria-label="Actions" /></tr></thead>
              <tbody>
                {visibleTransactions.map(item => (
                  <tr key={item.id}>
                    <td><div className="transaction-name"><span className={`transaction-icon ${item.type}`}>{item.type === 'income' ? '↓' : '↑'}</span><span><strong>{item.description || item.category}</strong><small>{item.type === 'income' ? 'Income' : 'Expense'}</small></span></div></td>
                    <td>{item.category}</td>
                    <td>{new Date(`${String(item.date).slice(0, 10)}T00:00:00`).toLocaleDateString()}</td>
                    <td className={item.type === 'income' ? 'positive amount-cell' : 'negative amount-cell'}>{item.type === 'income' ? '+' : '−'}{money(item.amount)}</td>
                    <td><div className="row-actions"><button onClick={() => startEdit(item)} aria-label="Edit transaction">Edit</button><button className="delete-action" onClick={() => remove(item)} aria-label="Delete transaction">Delete</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <footer className="app-footer">Fintrack · A personal finance project</footer>
    </main>
  );
}
