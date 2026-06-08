import { FormEvent, useEffect, useState } from 'react';
import api, { apiErrorMessage } from '../api';
import type { Flock, Mortality } from '../types';
import Modal from '../components/Modal';

const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = { name: '', breed: '', initialCount: '', startDate: today(), notes: '' };

export default function Flocks() {
  const [flocks, setFlocks] = useState<Flock[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [mortOpen, setMortOpen] = useState(false);
  const [mortFlock, setMortFlock] = useState<Flock | null>(null);
  const [mortLogs, setMortLogs] = useState<Mortality[]>([]);
  const [mortForm, setMortForm] = useState({ date: today(), count: '', cause: '' });

  const load = async () => {
    try {
      const { data } = await api.get<Flock[]>('/flocks');
      setFlocks(data);
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditId(null); setForm(emptyForm); setFormOpen(true); };
  const openEdit = (f: Flock) => {
    setEditId(f.id);
    setForm({ name: f.name, breed: f.breed ?? '', initialCount: String(f.initialCount), startDate: f.startDate, notes: f.notes ?? '' });
    setFormOpen(true);
  };

  const submitForm = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, initialCount: Number(form.initialCount) };
      if (editId) await api.put(`/flocks/${editId}`, payload);
      else await api.post('/flocks', payload);
      setFormOpen(false);
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  const remove = async (f: Flock) => {
    if (!confirm(`Delete flock "${f.name}"? This removes its production & mortality data.`)) return;
    try { await api.delete(`/flocks/${f.id}`); load(); } catch (e) { setError(apiErrorMessage(e)); }
  };

  const openMortality = async (f: Flock) => {
    setMortFlock(f);
    setMortForm({ date: today(), count: '', cause: '' });
    setMortOpen(true);
    const { data } = await api.get<Mortality[]>(`/flocks/${f.id}/mortality`);
    setMortLogs(data);
  };

  const submitMortality = async (e: FormEvent) => {
    e.preventDefault();
    if (!mortFlock) return;
    try {
      await api.post(`/flocks/${mortFlock.id}/mortality`, { ...mortForm, count: Number(mortForm.count) });
      const { data } = await api.get<Mortality[]>(`/flocks/${mortFlock.id}/mortality`);
      setMortLogs(data);
      setMortForm({ date: today(), count: '', cause: '' });
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((s) => ({ ...s, [k]: e.target.value }));

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Flock Management</h1>
          <p className="text-gray-500">Track batches, mortality, and live bird counts.</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ New Flock</button>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="mt-8 text-gray-500">Loading…</p>
      ) : flocks.length === 0 ? (
        <div className="card mt-6 p-10 text-center text-gray-500">
          No flocks yet. Click <b>New Flock</b> to add your first batch.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {flocks.map((f) => {
            const pct = f.initialCount ? Math.round((f.liveCount / f.initialCount) * 100) : 0;
            return (
              <div key={f.id} className="card animate-fade-up p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900">{f.name}</h3>
                    <p className="text-sm text-gray-500">{f.breed || '—'}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${f.status === 'ACTIVE' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {f.status}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <Stat label="Initial" value={f.initialCount} />
                  <Stat label="Mortality" value={f.totalMortality} danger />
                  <Stat label="Live" value={f.liveCount} accent />
                </div>
                <div className="mt-3">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-gray-400">{pct}% alive · started {f.startDate}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => openMortality(f)}>Log Mortality</button>
                  <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => openEdit(f)}>Edit</button>
                  <button className="btn-outline px-3 py-1.5 text-xs text-red-600" onClick={() => remove(f)}>Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit modal */}
      <Modal open={formOpen} title={editId ? 'Edit Flock' : 'New Flock'} onClose={() => setFormOpen(false)}>
        <form onSubmit={submitForm} className="space-y-4">
          <div><label className="label">Batch Name</label><input className="input" value={form.name} onChange={set('name')} required placeholder="Batch A - Layers" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Breed</label><input className="input" value={form.breed} onChange={set('breed')} placeholder="BV-300" /></div>
            <div><label className="label">Initial Bird Count</label><input className="input" type="number" min={1} value={form.initialCount} onChange={set('initialCount')} required /></div>
          </div>
          <div><label className="label">Start Date</label><input className="input" type="date" value={form.startDate} onChange={set('startDate')} required /></div>
          <div><label className="label">Notes</label><textarea className="input" rows={2} value={form.notes} onChange={set('notes')} /></div>
          <button className="btn-primary w-full">{editId ? 'Save Changes' : 'Create Flock'}</button>
        </form>
      </Modal>

      {/* Mortality modal */}
      <Modal open={mortOpen} title={`Mortality — ${mortFlock?.name ?? ''}`} onClose={() => setMortOpen(false)}>
        <form onSubmit={submitMortality} className="grid grid-cols-3 gap-3">
          <div><label className="label">Date</label><input className="input" type="date" value={mortForm.date} onChange={(e) => setMortForm((s) => ({ ...s, date: e.target.value }))} required /></div>
          <div><label className="label">Count</label><input className="input" type="number" min={1} value={mortForm.count} onChange={(e) => setMortForm((s) => ({ ...s, count: e.target.value }))} required /></div>
          <div><label className="label">Cause</label><input className="input" value={mortForm.cause} onChange={(e) => setMortForm((s) => ({ ...s, cause: e.target.value }))} placeholder="Disease" /></div>
          <button className="btn-primary col-span-3">Add Record</button>
        </form>
        <div className="mt-4 max-h-52 overflow-y-auto">
          {mortLogs.length === 0 ? <p className="text-sm text-gray-400">No records yet.</p> : (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-gray-400"><th className="py-1">Date</th><th>Count</th><th>Cause</th></tr></thead>
              <tbody>
                {mortLogs.map((m) => (
                  <tr key={m.id} className="border-t border-gray-50"><td className="py-1.5">{m.date}</td><td className="text-red-600">{m.count}</td><td>{m.cause || '—'}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Modal>
    </div>
  );
}

function Stat({ label, value, danger, accent }: { label: string; value: number; danger?: boolean; accent?: boolean }) {
  return (
    <div className="rounded-lg bg-gray-50 py-2">
      <p className={`text-lg font-bold ${danger ? 'text-red-600' : accent ? 'text-brand-600' : 'text-gray-900'}`}>{value}</p>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  );
}
