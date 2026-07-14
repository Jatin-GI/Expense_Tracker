import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/ui/PageHeader";
import StatCard from "../components/ui/StatCard";
import MonthYearFilter from "../components/ui/MonthYearFilter";
import { reportApi } from "../services/api";
import { formatCurrency, formatDate, getCurrentMonthYear, mapCategory } from "../utils/helpers";

export default function Dashboard() {
  const current = getCurrentMonthYear();
  const [month, setMonth] = useState(current.month);
  const [year, setYear] = useState(current.year);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    reportApi
      .getDashboard({ month, year })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [month, year]);

  const monthLabel = new Date(year, month - 1).toLocaleString("en", {
    month: "long",
    year: "numeric",
  });

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Overview of your finances for ${monthLabel}`}
        action={
          <Link
            to="/transactions"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add transaction
          </Link>
        }
      />

      <div className="mb-6">
        <MonthYearFilter
          month={month}
          year={year}
          onMonthChange={setMonth}
          onYearChange={setYear}
        />
      </div>

      {loading && <div className="text-muted">Loading dashboard...</div>}

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {!loading && !error && data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Total Income"
              value={formatCurrency(data.stats.income)}
              trend="up"
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 11l5-5m0 0l5 5m-5-5v12" />
                </svg>
              }
            />
            <StatCard
              label="Total Expenses"
              value={formatCurrency(data.stats.expenses)}
              trend="down"
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                </svg>
              }
            />
            <StatCard
              label="Net Balance"
              value={formatCurrency(data.stats.balance)}
              trend={data.stats.balance >= 0 ? "up" : "down"}
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              }
            />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-base font-semibold text-ink">Budget progress</h2>
              <div className="mt-5 space-y-4">
                {data.spendingByCategory.length === 0 ? (
                  <p className="text-sm text-muted">No budget data for {monthLabel}.</p>
                ) : (
                  data.spendingByCategory.map(({ category, spent, limit }) => {
                    const cat = mapCategory(category);
                    const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
                    const overBudget = spent > limit && limit > 0;
                    return (
                      <div key={category.id}>
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-ink">{cat.name}</span>
                          <span className={overBudget ? "text-red-500" : "text-muted"}>
                            {formatCurrency(spent)} / {formatCurrency(limit)}
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all ${overBudget ? "bg-red-500" : "bg-brand-500"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink">Recent transactions</h2>
                <Link to="/transactions" className="text-sm font-medium text-brand-600 hover:text-brand-700">
                  View all
                </Link>
              </div>
              <div className="mt-5 divide-y divide-border">
                {data.recentTransactions.length === 0 ? (
                  <p className="text-sm text-muted">No transactions for {monthLabel}.</p>
                ) : (
                  data.recentTransactions.map((tx) => {
                    const category = mapCategory(tx.category);
                    const isIncome = tx.transactionType === "income";
                    return (
                      <div key={tx.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-3">
                          <div className={`rounded-lg px-2.5 py-1 text-xs font-medium ${category?.color}`}>
                            {category?.name}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-ink">{tx.description || "—"}</p>
                            <p className="text-xs text-muted">{formatDate(tx.date)}</p>
                          </div>
                        </div>
                        <span className={`text-sm font-semibold ${isIncome ? "text-emerald-600" : "text-ink"}`}>
                          {isIncome ? "+" : "-"}{formatCurrency(tx.amount)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
