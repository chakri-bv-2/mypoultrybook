import { FormEvent, useEffect, useMemo, useState } from 'react';
import api, { apiErrorMessage, inr } from '../api';
import type { Expense } from '../types';
import Modal from '../components/Modal';

const CATEGORIES = ['FEED', 'MEDICINE', 'LABOR', 'ELECTRICITY', 'TRANSPORT', 'OTHER'];
const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = { date: today(), category: 'FEED', amount: '', note: '' };

const CAT_STYLE: Record<string, string> = {
  FEED: 'bg-amber-50 text-amber-700',
  MEDICINE: 'bg-red-50 text-red-700',
  LABOR: 'bg-blue-50 text-blue-700',
  ELECTRICITY: 'bg-purple-50 text-purple-700',
  TRANSPORT: 'bg-green-50 text-green-700',
  OTHER: 'bg-gray-100 text-gray-600',
};

export default function Expenses() {
  const [rows, setRows] = useState<Expense[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try { setRows((await api.get<Expense[]>('/expenses')).data); }
    catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditId(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (x: Expense) => {
    setEditId(x.id);
    setForm({ date: x.date, category: x.category, amount: String(x.amount), note: x.note ?? '' });
    setOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editId) await api.put(`/expenses/${editId}`, payload);
      else await api.post('/expenses', payload);
      setOpen(false);
      load();
    } catch (err) { setError(apiErrorMessage(err)); }
  };

  const remove = async (id: number) => {
    if (!confirm('Delete this expense?')) return;
    try { await api.delete(`/expenses/${id}`); load(); } catch (e) { setError(apiErrorMessage(e)); }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((s) => ({ ...s, [k]: e.target.value }));

  const total = rows.reduce((s, r) => s + Number(r.amount), 0);
  const thisMonth = useMemo(() => {
    const m = new Date().toISOString().slice(0, 7);
    return rows.filter((r) => r.date.startsWith(m)).reduce((s, r) => s + Number(r.amount), 0);
  }, [rows]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Expenses</h1>
          <p className="text-gray-500">Track and categorize all farm expenses.</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Add Expense</button>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Summary label="Total Expenses" value={inr(total)} />
        <Summary label="This Month" value={inr(thisMonth)} />
        <Summary label="Entries" value={String(rows.length)} />
      </div>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-gray-100">
            <tr><th className="th">Date</th><th className="th">Category</th><th className="th">Note</th><th className="th">Amount</th><th className="th"></th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="td" colSpan={5}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="td text-center text-gray-400" colSpan={5}>No expenses yet.</td></tr>
            ) : rows.map((x) => (
              <tr key={x.id} className="border-b border-gray-50">
                <td className="td">{x.date}</td>
                <td className="td"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${CAT_STYLE[x.category]}`}>{x.category}</span></td>
                <td className="td text-gray-500">{x.note || '—'}</td>
                <td className="td font-semibold">{inr(Number(x.amount))}</td>
                <td className="td">
                  <button className="mr-3 text-xs text-brand-600 hover:underline" onClick={() => openEdit(x)}>Edit</button>
                  <button className="text-xs text-red-600 hover:underline" onClick={() => remove(x.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} title={editId ? 'Edit Expense' : 'Add Expense'} onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Date</label><input className="input" type="date" value={form.date} onChange={set('date')} required /></div>
            <div><label className="label">Category</label>
              <select className="input" value={form.category} onChange={set('category')}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div><label className="label">Amount (₹)</label><input className="input" type="number" min={0} step="0.01" value={form.amount} onChange={set('amount')} required /></div>
          <div><label className="label">Note</label><input className="input" value={form.note} onChange={set('note')} placeholder="e.g. Layer feed - 20 bags" /></div>
          <button className="btn-primary w-full">{editId ? 'Save Changes' : 'Add Expense'}</button>
        </form>
      </Modal>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-gray-900">{value}</p>
    </div>
  );
}
