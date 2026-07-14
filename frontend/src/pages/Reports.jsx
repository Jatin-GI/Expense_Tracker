import { useEffect, useState } from "react";
import PageHeader from "../components/ui/PageHeader";
import MonthYearFilter from "../components/ui/MonthYearFilter";
import { reportApi } from "../services/api";
import { formatCurrency, getCurrentMonthYear, mapCategory } from "../utils/helpers";

export default function Reports() {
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
      .getReports({ month, year })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [month, year]);

  const monthLabel = new Date(year, month - 1).toLocaleString("en", {
    month: "long",
    year: "numeric",
  });

  const totalExpenseSpent = data?.spendingByCategory.reduce((sum, s) => sum + s.spent, 0) ?? 0;
  const maxTrend = data
    ? Math.max(...data.monthlyTrend.flatMap((m) => [m.income, m.expenses]), 1)
    : 1;

  return (
    <div>
      <PageHeader
        title="Reports"
        description={`Financial analysis for ${monthLabel}`}
      />

      <div className="mb-6">
        <MonthYearFilter
          month={month}
          year={year}
          onMonthChange={setMonth}
          onYearChange={setYear}
        />
      </div>

      {loading && <div className="text-muted">Loading reports...</div>}

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {!loading && !error && data && (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-sm text-muted">Savings rate</p>
              <p className="mt-1 text-2xl font-bold text-ink">{data.stats.savingsRate}%</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-sm text-muted">Avg. daily spend</p>
              <p className="mt-1 text-2xl font-bold text-ink">{formatCurrency(data.stats.avgDailySpend)}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-sm text-muted">Transactions</p>
              <p className="mt-1 text-2xl font-bold text-ink">{data.stats.transactionCount}</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-base font-semibold text-ink">Monthly trend</h2>
              <p className="mt-1 text-xs text-muted">Last 5 months ending {monthLabel}</p>
              <div className="mt-6 flex items-end justify-between gap-3" style={{ height: 200 }}>
                {data.monthlyTrend.map((m) => (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex w-full items-end justify-center gap-1" style={{ height: 160 }}>
                      <div
                        className="w-3 rounded-t bg-emerald-400"
                        style={{ height: `${(m.income / maxTrend) * 100}%` }}
                        title={`Income: ${formatCurrency(m.income)}`}
                      />
                      <div
                        className="w-3 rounded-t bg-red-400"
                        style={{ height: `${(m.expenses / maxTrend) * 100}%` }}
                        title={`Expenses: ${formatCurrency(m.expenses)}`}
                      />
                    </div>
                    <span className="text-xs text-muted">{m.month}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-4 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Income
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-red-400" /> Expenses
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-base font-semibold text-ink">Spending by category</h2>
              <div className="mt-5 space-y-4">
                {data.spendingByCategory.length === 0 ? (
                  <p className="text-sm text-muted">No expense data for {monthLabel}.</p>
                ) : (
                  data.spendingByCategory.map(({ category, spent }) => {
                    const pct = totalExpenseSpent > 0 ? (spent / totalExpenseSpent) * 100 : 0;
                    return (
                      <div key={category.id}>
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-ink">{category.name}</span>
                          <span className="text-muted">
                            {formatCurrency(spent)} ({pct.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-base font-semibold text-ink">Payment methods</h2>
              <div className="mt-5 space-y-3">
                {Object.keys(data.paymentBreakdown).length === 0 ? (
                  <p className="text-sm text-muted">No payment data for {monthLabel}.</p>
                ) : (
                  Object.entries(data.paymentBreakdown).map(([mode, amount]) => (
                    <div key={mode} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                      <span className="text-sm font-medium capitalize text-ink">{mode}</span>
                      <span className="text-sm font-semibold text-ink">{formatCurrency(amount)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-base font-semibold text-ink">Income vs expense categories</h2>
              <div className="mt-5 space-y-3">
                {data.categoryTotals.length === 0 ? (
                  <p className="text-sm text-muted">No category totals for {monthLabel}.</p>
                ) : (
                  data.categoryTotals.map(({ category, total }) => {
                    const cat = mapCategory(category);
                    return (
                      <div key={category.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`rounded-lg px-2 py-0.5 text-xs font-medium ${cat.color}`}>
                            {cat.name}
                          </span>
                          <span className="text-xs capitalize text-muted">{cat.categoryType}</span>
                        </div>
                        <span className="text-sm font-semibold text-ink">{formatCurrency(total)}</span>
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
