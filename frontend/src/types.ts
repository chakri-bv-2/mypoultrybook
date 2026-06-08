export interface AuthUser {
  token: string;
  userId: number;
  name: string;
  email: string;
  farmName: string;
}

export interface Flock {
  id: number;
  name: string;
  breed: string;
  initialCount: number;
  totalMortality: number;
  liveCount: number;
  startDate: string;
  status: string;
  notes: string;
}

export interface Mortality {
  id: number;
  flockId: number;
  date: string;
  count: number;
  cause: string;
}

export interface Production {
  id: number;
  flockId: number;
  flockName: string;
  date: string;
  gradeAEggs: number;
  crackedEggs: number;
  dirtyEggs: number;
  total: number;
  breakagePercent: number;
}

export interface Expense {
  id: number;
  date: string;
  category: string;
  amount: number;
  note: string;
}

export interface Sale {
  id: number;
  date: string;
  customerName: string;
  quantity: number;
  pricePerEgg: number;
  revenue: number;
}

export interface DashboardSummary {
  kpis: {
    totalEggs: number;
    revenue: number;
    expenses: number;
    netProfit: number;
    liveBirds: number;
  };
  productionTrend: { date: string; eggs: number }[];
  expenseBreakdown: { category: string; amount: number }[];
}
