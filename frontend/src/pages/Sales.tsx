import { FormEvent, useEffect, useMemo, useState } from 'react';
import api, { apiErrorMessage, inr } from '../api';
import type { Sale } from '../types';
import Modal from '../components/Modal';

const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = { date: today(), customerName: '', quantity: '', pricePerEgg: '' };

export default function Sales() {
  const [rows, setRows] = useState<Sale[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try { setRows((await api.get<Sale[]>('/sales')).data); }
    catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/sales', {
        date: form.date,
        customerName: form.customerName,
        quantity: Number(form.quantity),
        pricePerEgg: Number(form.pricePerEgg),
      });
      setOpen(false);
      setForm(emptyForm);
      load();
    } catch (err) { setError(apiErrorMessage(err)); }
  };

  const remove = async (id: number) => {
    if (!confirm('Delete this sale?')) return;
    try { await api.delete(`/sales/${id}`); load(); } catch (e) { setError(apiErrorMessage(e)); }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((s) => ({ ...s, [k]: e.target.value }));

  const totalRevenue = rows.reduce((s, r) => s + Number(r.revenue), 0);
  const totalEggsSold = rows.reduce((s, r) => s + r.quantity, 0);
  const livePreview = useMemo(() => {
    const q = Number(form.quantity), p = Number(form.pricePerEgg);
    return q > 0 && p > 0 ? q * p : 0;
  }, [form.quantity, form.pricePerEgg]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Egg Sales</h1>
          <p className="text-gray-500">Record sales and auto-calculate revenue.</p>
        </div>
        <button className="btn-primary" onClick={() => { setForm(emptyForm); setOpen(true); }}>+ Record Sale</button>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Summary label="Total Revenue" value={inr(totalRevenue)} />
        <Summary label="Eggs Sold" value={totalEggsSold.toLocaleString('en-IN')} />
        <Summary label="Transactions" value={String(rows.length)} />
      </div>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-gray-100">
            <tr><th className="th">Date</th><th className="th">Customer</th><th className="th">Qty</th><th className="th">Price/Egg</th><th className="th">Revenue</th><th className="th"></th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="td" colSpan={6}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="td text-center text-gray-400" colSpan={6}>No sales yet.</td></tr>
            ) : rows.map((r) => (
              <tr key={r.id} className="border-b border-gray-50">
                <td className="td">{r.date}</td>
                <td className="td font-medium">{r.customerName}</td>
                <td className="td">{r.quantity}</td>
                <td className="td">{inr(Number(r.pricePerEgg))}</td>
                <td className="td font-semibold text-green-700">{inr(Number(r.revenue))}</td>
                <td className="td"><button className="text-xs text-red-600 hover:underline" onClick={() => remove(r.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} title="Record Egg Sale" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Date</label><input className="input" type="date" value={form.date} onChange={set('date')} required /></div>
            <div><label className="label">Customer Name</label><input className="input" value={form.customerName} onChange={set('customerName')} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Quantity (eggs)</label><input className="input" type="number" min={1} value={form.quantity} onChange={set('quantity')} required /></div>
            <div><label className="label">Price per Egg (₹)</label><input className="input" type="number" min={0} step="0.01" value={form.pricePerEgg} onChange={set('pricePerEgg')} required /></div>
          </div>
          <div className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
            Revenue: <span className="font-bold">{inr(livePreview)}</span>
          </div>
          <button className="btn-primary w-full">Save Sale</button>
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
