import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api, { apiErrorMessage, inr } from '../api';
import type { DashboardSummary } from '../types';
import { EggIcon, MoneyIcon, MinusIcon, TrendIcon, BirdIcon } from '../components/icons';
import { useAuth } from '../auth';

const PIE_COLORS = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#6b7280'];
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<DashboardSummary>('/dashboard/summary').then((r) => setData(r.data)).catch((e) => setError(apiErrorMessage(e)));
  }, []);

  const k = data?.kpis;
  const cards = [
    { label: 'Total Eggs', value: (k?.totalEggs ?? 0).toLocaleString('en-IN'), icon: EggIcon, accent: 'border-amber-500', tint: 'bg-amber-50 text-amber-600' },
    { label: 'Revenue', value: inr(k?.revenue ?? 0), icon: MoneyIcon, accent: 'border-green-500', tint: 'bg-green-50 text-green-600' },
    { label: 'Expenses', value: inr(k?.expenses ?? 0), icon: MinusIcon, accent: 'border-red-500', tint: 'bg-red-50 text-red-600' },
    { label: 'Net Profit', value: inr(k?.netProfit ?? 0), icon: TrendIcon, accent: 'border-blue-500', tint: 'bg-blue-50 text-blue-600' },
    { label: 'Live Birds', value: (k?.liveBirds ?? 0).toLocaleString('en-IN'), icon: BirdIcon, accent: 'border-purple-500', tint: 'bg-purple-50 text-purple-600' },
  ];

  const pieData = (data?.expenseBreakdown ?? []).map((e) => ({ name: e.category, value: Number(e.amount) }));
  const trend = (data?.productionTrend ?? []).map((t) => ({ ...t, label: fmtDate(t.date) }));

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">
        Welcome back, {user?.name?.split(' ')[0]} 👋
      </h1>
      <p className="mt-1 text-gray-500">Here's how {user?.farmName} is doing.</p>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {/* KPI cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className={`card animate-fade-up border-l-4 p-4 ${c.accent}`}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{c.label}</p>
              <span className={`flex h-8 w-8 items-center justify-center rounded-full ${c.tint}`}>
                <c.icon width={16} height={16} />
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-bold text-gray-900">Production Trend</h2>
          <p className="mb-4 text-sm text-gray-500">Eggs collected — last 7 days</p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trend} margin={{ left: -10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="eggs" stroke="#d97706" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} name="Eggs" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="font-bold text-gray-900">Expense Breakdown</h2>
          <p className="mb-4 text-sm text-gray-500">By category</p>
          {pieData.length === 0 ? (
            <p className="py-16 text-center text-sm text-gray-400">No expenses yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => e.name}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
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
