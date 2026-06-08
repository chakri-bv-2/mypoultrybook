import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api, { apiErrorMessage, inr } from '../api';

interface ReportData {
  profitLoss: { revenue: number; expenses: number; netProfit: number };
  production: { gradeA: number; cracked: number; dirty: number; total: number; breakagePercent: number };
  expenseBreakdown: { category: string; amount: number }[];
  productionTrend: { date: string; eggs: number }[];
}

const PIE_COLORS = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#6b7280'];
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function Reports() {
  const [data, setData] = useState<ReportData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<ReportData>('/reports/summary').then((r) => setData(r.data)).catch((e) => setError(apiErrorMessage(e)));
  }, []);

  if (error) return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>;
  if (!data) return <p className="text-gray-500">Loading…</p>;

  const pl = data.profitLoss;
  const prod = data.production;
  const profitable = pl.netProfit >= 0;
  const pie = data.expenseBreakdown.map((e) => ({ name: e.category, value: Number(e.amount) }));
  const trend = data.productionTrend.map((t) => ({ ...t, label: fmtDate(t.date) }));

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">Reports & Analysis</h1>
      <p className="text-gray-500">Profit &amp; loss, production and expense breakdowns.</p>

      {/* P&L cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <PL label="Revenue" value={inr(pl.revenue)} tone="text-green-700" />
        <PL label="Expenses" value={inr(pl.expenses)} tone="text-red-700" />
        <PL label="Net Profit" value={inr(pl.netProfit)} tone={profitable ? 'text-brand-600' : 'text-red-700'}
            sub={profitable ? 'Profit' : 'Loss'} />
      </div>

      {/* Production summary */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        <Mini label="Total Eggs" value={prod.total.toLocaleString('en-IN')} />
        <Mini label="Grade A" value={prod.gradeA.toLocaleString('en-IN')} />
        <Mini label="Cracked" value={prod.cracked.toLocaleString('en-IN')} />
        <Mini label="Dirty" value={prod.dirty.toLocaleString('en-IN')} />
        <Mini label="Breakage" value={`${prod.breakagePercent}%`} />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-bold text-gray-900">Production (Last 30 Days)</h2>
          <p className="mb-4 text-sm text-gray-500">Eggs collected per day</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trend} margin={{ left: -10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="eggs" fill="#d97706" radius={[4, 4, 0, 0]} name="Eggs" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="font-bold text-gray-900">Expense Analysis</h2>
          <p className="mb-4 text-sm text-gray-500">Spending by category</p>
          {pie.length === 0 ? (
            <p className="py-16 text-center text-sm text-gray-400">No expenses recorded.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={(e) => `${e.name}`}>
                  {pie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => inr(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

function PL({ label, value, tone, sub }: { label: string; value: string; tone: string; sub?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
      <p className={`mt-1 text-2xl font-extrabold ${tone}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-gray-400">{sub}</p>}
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4 text-center">
      <p className="text-lg font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  );
}
