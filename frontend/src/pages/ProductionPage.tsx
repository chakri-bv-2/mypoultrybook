import { FormEvent, useEffect, useState } from 'react';
import api, { apiErrorMessage } from '../api';
import type { Flock, Production } from '../types';
import Modal from '../components/Modal';

const today = () => new Date().toISOString().slice(0, 10);

export default function ProductionPage() {
  const [rows, setRows] = useState<Production[]>([]);
  const [flocks, setFlocks] = useState<Flock[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ flockId: '', date: today(), gradeAEggs: '', crackedEggs: '0', dirtyEggs: '0' });

  const load = async () => {
    try {
      const [p, f] = await Promise.all([api.get<Production[]>('/production'), api.get<Flock[]>('/flocks')]);
      setRows(p.data);
      setFlocks(f.data);
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const openForm = () => {
    setForm({ flockId: flocks[0] ? String(flocks[0].id) : '', date: today(), gradeAEggs: '', crackedEggs: '0', dirtyEggs: '0' });
    setOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/production', {
        flockId: Number(form.flockId),
        date: form.date,
        gradeAEggs: Number(form.gradeAEggs),
        crackedEggs: Number(form.crackedEggs),
        dirtyEggs: Number(form.dirtyEggs),
      });
      setOpen(false);
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Delete this entry?')) return;
    try { await api.delete(`/production/${id}`); load(); } catch (e) { setError(apiErrorMessage(e)); }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((s) => ({ ...s, [k]: e.target.value }));

  const totalEggs = rows.reduce((s, r) => s + r.total, 0);
  const avgBreakage = rows.length ? (rows.reduce((s, r) => s + r.breakagePercent, 0) / rows.length).toFixed(2) : '0';

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Daily Production</h1>
          <p className="text-gray-500">Record egg collection and track breakage.</p>
        </div>
        <button className="btn-primary" onClick={openForm} disabled={flocks.length === 0}>+ Record Production</button>
      </div>

      {flocks.length === 0 && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">Add a flock first to record production.</p>}
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Summary label="Entries" value={String(rows.length)} />
        <Summary label="Total Eggs" value={totalEggs.toLocaleString('en-IN')} />
        <Summary label="Avg Breakage" value={`${avgBreakage}%`} />
      </div>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-gray-100">
            <tr>
              <th className="th">Date</th><th className="th">Flock</th><th className="th">Grade A</th>
              <th className="th">Cracked</th><th className="th">Dirty</th><th className="th">Total</th>
              <th className="th">Breakage</th><th className="th"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="td" colSpan={8}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="td text-center text-gray-400" colSpan={8}>No production records yet.</td></tr>
            ) : rows.map((r) => (
              <tr key={r.id} className="border-b border-gray-50">
                <td className="td">{r.date}</td>
                <td className="td">{r.flockName}</td>
                <td className="td font-medium text-green-700">{r.gradeAEggs}</td>
                <td className="td text-red-600">{r.crackedEggs}</td>
                <td className="td text-amber-600">{r.dirtyEggs}</td>
                <td className="td font-bold">{r.total}</td>
                <td className="td">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${r.breakagePercent > 5 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                    {r.breakagePercent}%
                  </span>
                </td>
                <td className="td"><button className="text-xs text-red-600 hover:underline" onClick={() => remove(r.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} title="Record Daily Production" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Flock</label>
              <select className="input" value={form.flockId} onChange={set('flockId')} required>
                {flocks.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div><label className="label">Date</label><input className="input" type="date" value={form.date} onChange={set('date')} required /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Grade A</label><input className="input" type="number" min={0} value={form.gradeAEggs} onChange={set('gradeAEggs')} required /></div>
            <div><label className="label">Cracked</label><input className="input" type="number" min={0} value={form.crackedEggs} onChange={set('crackedEggs')} /></div>
            <div><label className="label">Dirty</label><input className="input" type="number" min={0} value={form.dirtyEggs} onChange={set('dirtyEggs')} /></div>
          </div>
          <button className="btn-primary w-full">Save Entry</button>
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
