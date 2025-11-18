'use client';

import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BadgeDollarSign,
  CircleDollarSign,
  PieChart as PieChartIcon,
  Wallet,
} from 'lucide-react';

type Category =
  | 'Housing'
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Utilities'
  | 'Health'
  | 'Other';

type PaymentMethod = 'Credit Card' | 'Debit Card' | 'Cash' | 'Bank Transfer';

type Expense = {
  id: string;
  description: string;
  category: Category;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  notes?: string;
};

const initialExpenses: Expense[] = [
  {
    id: '1',
    description: 'Downtown apartment rent',
    category: 'Housing',
    amount: 1450,
    date: '2024-05-01',
    paymentMethod: 'Bank Transfer',
  },
  {
    id: '2',
    description: 'Grocery run at FreshMart',
    category: 'Food',
    amount: 126.35,
    date: '2024-05-05',
    paymentMethod: 'Credit Card',
  },
  {
    id: '3',
    description: 'Monthly subway pass',
    category: 'Transportation',
    amount: 89.0,
    date: '2024-05-03',
    paymentMethod: 'Debit Card',
  },
  {
    id: '4',
    description: 'Dinner with friends',
    category: 'Entertainment',
    amount: 68.72,
    date: '2024-05-12',
    paymentMethod: 'Credit Card',
  },
  {
    id: '5',
    description: 'Electricity and gas bill',
    category: 'Utilities',
    amount: 112.54,
    date: '2024-05-09',
    paymentMethod: 'Debit Card',
  },
  {
    id: '6',
    description: 'Streaming subscriptions',
    category: 'Entertainment',
    amount: 29.99,
    date: '2024-05-02',
    paymentMethod: 'Credit Card',
  },
  {
    id: '7',
    description: 'Doctor check-up co-pay',
    category: 'Health',
    amount: 40,
    date: '2024-05-16',
    paymentMethod: 'Debit Card',
    notes: 'Annual physical',
  },
  {
    id: '8',
    description: 'Weekend road trip gas',
    category: 'Transportation',
    amount: 54.12,
    date: '2024-05-18',
    paymentMethod: 'Credit Card',
  },
  {
    id: '9',
    description: 'Farmers market produce',
    category: 'Food',
    amount: 34.5,
    date: '2024-05-19',
    paymentMethod: 'Cash',
  },
  {
    id: '10',
    description: 'Yoga studio membership',
    category: 'Health',
    amount: 75,
    date: '2024-05-06',
    paymentMethod: 'Debit Card',
  },
  {
    id: '11',
    description: 'Coffee shop co-working day',
    category: 'Other',
    amount: 18.75,
    date: '2024-05-21',
    paymentMethod: 'Credit Card',
  },
  {
    id: '12',
    description: 'Ride share to airport',
    category: 'Transportation',
    amount: 43.35,
    date: '2024-05-24',
    paymentMethod: 'Credit Card',
  },
];

const categoryBudget: Record<Category, number> = {
  Housing: 1500,
  Food: 450,
  Transportation: 200,
  Entertainment: 180,
  Utilities: 160,
  Health: 150,
  Other: 120,
};

const paymentMethods: PaymentMethod[] = [
  'Credit Card',
  'Debit Card',
  'Cash',
  'Bank Transfer',
];

const categories: Category[] = [
  'Housing',
  'Food',
  'Transportation',
  'Entertainment',
  'Utilities',
  'Health',
  'Other',
];

type FormState = {
  description: string;
  amount: string;
  category: Category;
  date: string;
  paymentMethod: PaymentMethod;
  notes: string;
};

const emptyForm: FormState = {
  description: '',
  amount: '',
  category: 'Food',
  date: format(new Date(), 'yyyy-MM-dd'),
  paymentMethod: 'Credit Card',
  notes: '',
};

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [filters, setFilters] = useState({
    month: '2024-05',
    category: 'All' as Category | 'All',
    paymentMethod: 'All' as PaymentMethod | 'All',
    search: '',
  });
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const matchesMonth =
        filters.month === 'All' || expense.date.startsWith(filters.month);
      const matchesCategory =
        filters.category === 'All' || expense.category === filters.category;
      const matchesPayment =
        filters.paymentMethod === 'All' ||
        expense.paymentMethod === filters.paymentMethod;
      const matchesSearch =
        filters.search.trim().length === 0 ||
        expense.description
          .toLowerCase()
          .includes(filters.search.trim().toLowerCase());

      return (
        matchesMonth && matchesCategory && matchesPayment && matchesSearch
      );
    });
  }, [expenses, filters]);

  const totalSpent = useMemo(
    () => filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0),
    [filteredExpenses],
  );

  const categoryTotals = useMemo(() => {
    return filteredExpenses.reduce<Record<Category, number>>(
      (acc, expense) => {
        acc[expense.category] = (acc[expense.category] ?? 0) + expense.amount;
        return acc;
      },
      {} as Record<Category, number>,
    );
  }, [filteredExpenses]);

  const monthlyTotals = useMemo(() => {
    return expenses.reduce<Record<string, number>>((acc, expense) => {
      const monthKey = expense.date.slice(0, 7);
      acc[monthKey] = (acc[monthKey] ?? 0) + expense.amount;
      return acc;
    }, {});
  }, [expenses]);

  const topCategory = useMemo(() => {
    const [top] =
      Object.entries(categoryTotals)
        .filter(([, value]) => value > 0)
        .sort((a, b) => b[1] - a[1]) ?? [];
    if (!top) return null;
    const [category, amount] = top as [Category, number];
    const budget = categoryBudget[category];
    return {
      category,
      amount,
      variance: budget ? ((amount / budget) * 100).toFixed(0) : null,
    };
  }, [categoryTotals]);

  const monthlyTrendData = useMemo(() => {
    return Object.entries(monthlyTotals)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({
        month: format(parseISO(`${month}-01`), 'MMM yyyy'),
        amount: Number(amount.toFixed(2)),
      }));
  }, [monthlyTotals]);

  const categoryChartData = useMemo(() => {
    return categories
      .map((category) => ({
        name: category,
        value: Number((categoryTotals[category] ?? 0).toFixed(2)),
      }))
      .filter((entry) => entry.value > 0);
  }, [categoryTotals]);

  const monthsAvailable = useMemo(() => {
    const uniqueMonths = new Set(
      expenses.map((expense) => expense.date.slice(0, 7)),
    );
    return Array.from(uniqueMonths).sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  const handleFilterChange = <K extends keyof typeof filters>(
    key: K,
    value: (typeof filters)[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleInputChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.description.trim()) {
      nextErrors.description = 'Description is required';
    }
    if (!form.amount || Number(form.amount) <= 0) {
      nextErrors.amount = 'Enter a positive amount';
    }
    if (!form.date) {
      nextErrors.date = 'Pick a date';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAddExpense = () => {
    if (!validateForm()) return;

    const newExpense: Expense = {
      id: createId(),
      description: form.description.trim(),
      amount: Number(Number(form.amount).toFixed(2)),
      category: form.category,
      date: form.date,
      paymentMethod: form.paymentMethod,
      notes: form.notes.trim() || undefined,
    };

    setExpenses((prev) => [newExpense, ...prev]);
    setForm((prev) => ({
      ...emptyForm,
      category: prev.category,
      paymentMethod: prev.paymentMethod,
    }));
    setFilters((prev) => ({
      ...prev,
      month: newExpense.date.slice(0, 7),
    }));
    setErrors({});
  };

  const budgetVariance = useMemo(() => {
    if (filters.category === 'All') return null;
    const spent = categoryTotals[filters.category] ?? 0;
    const budget = categoryBudget[filters.category];
    const delta = budget - spent;
    return { spent, budget, delta };
  }, [filters.category, categoryTotals]);

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Personal Expense Dashboard
            </h1>
            <p className="text-slate-300">
              Monitor daily spending, uncover trends, and stay aligned with your
              goals.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={filters.month}
              onChange={(event) =>
                handleFilterChange(
                  'month',
                  event.target.value as (typeof filters)['month'],
                )
              }
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
            >
              <option value="All">All months</option>
              {monthsAvailable.map((monthKey) => (
                <option key={monthKey} value={monthKey}>
                  {format(parseISO(`${monthKey}-01`), 'MMMM yyyy')}
                </option>
              ))}
            </select>
            <select
              value={filters.category}
              onChange={(event) =>
                handleFilterChange(
                  'category',
                  event.target.value as (typeof filters)['category'],
                )
              }
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
            >
              <option value="All">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <select
              value={filters.paymentMethod}
              onChange={(event) =>
                handleFilterChange(
                  'paymentMethod',
                  event.target.value as (typeof filters)['paymentMethod'],
                )
              }
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
            >
              <option value="All">All payments</option>
              {paymentMethods.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Search description"
              value={filters.search}
              onChange={(event) =>
                handleFilterChange(
                  'search',
                  event.target.value as (typeof filters)['search'],
                )
              }
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
            />
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={<BadgeDollarSign className="h-5 w-5 text-emerald-400" />}
            label="Filtered spend"
            value={`$${totalSpent.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
            helper={
              filters.month === 'All'
                ? 'Across all tracked months'
                : `In ${format(parseISO(`${filters.month}-01`), 'MMMM yyyy')}`
            }
          />
          <SummaryCard
            icon={<Wallet className="h-5 w-5 text-sky-400" />}
            label="Average expense"
            value={
              filteredExpenses.length === 0
                ? '$0.00'
                : `$${(totalSpent / filteredExpenses.length).toFixed(2)}`
            }
            helper={`${filteredExpenses.length} transactions`}
          />
          <SummaryCard
            icon={<CircleDollarSign className="h-5 w-5 text-amber-400" />}
            label="Largest category"
            value={topCategory ? topCategory.category : '-'}
            helper={
              topCategory
                ? `$${topCategory.amount.toFixed(0)} spent (${topCategory.variance}% of budget)`
                : 'No data in range'
            }
          />
          <SummaryCard
            icon={<PieChartIcon className="h-5 w-5 text-fuchsia-400" />}
            label="Budget variance"
            value={
              budgetVariance
                ? `${budgetVariance.delta >= 0 ? '+' : '-'}$${Math.abs(
                    budgetVariance.delta,
                  ).toFixed(0)}`
                : 'Select category'
            }
            helper={
              budgetVariance
                ? `Budget $${budgetVariance.budget.toFixed(
                    0,
                  )}, spent $${budgetVariance.spent.toFixed(0)}`
                : 'Pick a category to compare'
            }
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[2fr,1.2fr]">
          <Card>
            <CardHeader
              title="Spending trend"
              helper="Track how much you spend each month."
            />
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyTrendData}
                  margin={{ top: 16, right: 16, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#0f172a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1f2937"
                    opacity={0.65}
                    vertical={false}
                  />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={12}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1f2937',
                      borderRadius: '0.75rem',
                    }}
                    formatter={(value: number) => [
                      `$${value.toFixed(2)}`,
                      'Total',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSpend)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Category breakdown"
              helper="Where your money is going right now."
            />
            <div className="flex h-72 flex-col items-center justify-center gap-3">
              {categoryChartData.length === 0 ? (
                <p className="text-sm text-slate-400">
                  No expenses match the selected filters yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                    >
                      {categoryChartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={categoryToColor(entry.name as Category)}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#1f2937',
                        borderRadius: '0.75rem',
                      }}
                      formatter={(value: number, name: string) => [
                        `$${value.toFixed(2)}`,
                        name,
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr,1.1fr]">
          <Card>
            <CardHeader
              title="Log new expense"
              helper="Keep your dashboard current by adding spending as it happens."
            />
            <div className="grid gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-300">
                  Description
                </label>
                <input
                  value={form.description}
                  onChange={(event) =>
                    handleInputChange('description', event.target.value)
                  }
                  placeholder="e.g. Grocery run"
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
                />
                {errors.description && (
                  <span className="text-xs text-rose-400">
                    {errors.description}
                  </span>
                )}
              </div>

              <div className="grid gap-2 sm:grid-cols-2 sm:gap-6">
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-300">
                    Amount
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amount}
                    onChange={(event) =>
                      handleInputChange('amount', event.target.value)
                    }
                    placeholder="45.90"
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
                  />
                  {errors.amount && (
                    <span className="text-xs text-rose-400">
                      {errors.amount}
                    </span>
                  )}
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-300">
                    Date
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(event) =>
                      handleInputChange('date', event.target.value)
                    }
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
                  />
                  {errors.date && (
                    <span className="text-xs text-rose-400">{errors.date}</span>
                  )}
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 sm:gap-6">
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-300">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(event) =>
                      handleInputChange('category', event.target.value)
                    }
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-300">
                    Payment method
                  </label>
                  <select
                    value={form.paymentMethod}
                    onChange={(event) =>
                      handleInputChange('paymentMethod', event.target.value)
                    }
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
                  >
                    {paymentMethods.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-300">
                  Notes (optional)
                </label>
                <textarea
                  value={form.notes}
                  onChange={(event) =>
                    handleInputChange('notes', event.target.value)
                  }
                  rows={3}
                  placeholder="Add context so you remember what this was for."
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/70"
                />
              </div>

              <button
                type="button"
                onClick={handleAddExpense}
                className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:ring-offset-2 focus:ring-offset-slate-950"
              >
                Add expense
              </button>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Recent transactions"
              helper="Your latest spending activity."
            />
            <div className="overflow-hidden rounded-xl border border-slate-800">
              <table className="min-w-full divide-y divide-slate-800 text-sm">
                <thead className="bg-slate-900/60 text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Payment</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/70 bg-slate-950/40">
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-6 text-center text-slate-400"
                      >
                        No expenses match the filters. Add new activity to get
                        started.
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.slice(0, 8).map((expense) => (
                      <tr key={expense.id}>
                        <td className="px-4 py-3">
                          {format(parseISO(expense.date), 'MMM d')}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-100">
                            {expense.description}
                          </div>
                          {expense.notes && (
                            <p className="text-xs text-slate-400">
                              {expense.notes}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300">
                            {expense.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {expense.paymentMethod}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-100">
                          ${expense.amount.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  helper,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-900 bg-slate-950/60 p-5 shadow-lg shadow-black/30">
      <div className="flex items-center gap-3 text-slate-300">
        <span className="rounded-full bg-slate-900 p-2">{icon}</span>
        <span className="text-xs uppercase tracking-wider text-slate-400">
          {label}
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold text-slate-50">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{helper}</p>
    </div>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-900 bg-slate-950/60 p-5 shadow-lg shadow-black/30">
      {children}
    </section>
  );
}

function CardHeader({ title, helper }: { title: string; helper: string }) {
  return (
    <header className="mb-5">
      <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
      <p className="text-sm text-slate-400">{helper}</p>
    </header>
  );
}

function categoryToColor(category: Category) {
  const palette: Record<Category, string> = {
    Housing: '#818cf8',
    Food: '#34d399',
    Transportation: '#60a5fa',
    Entertainment: '#f472b6',
    Utilities: '#facc15',
    Health: '#f97316',
    Other: '#a855f7',
  };
  return palette[category];
}
