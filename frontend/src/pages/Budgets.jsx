import { useEffect, useState } from "react";
import PageHeader from "../components/ui/PageHeader";
import { budgetApi, categoryApi, transactionApi } from "../services/api";
import {
  formatCurrency,
  getCurrentMonthYear,
  mapCategory,
} from "../utils/helpers";
import MonthYearFilter from "../components/ui/MonthYearFilter";

export default function Budgets() {
  const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
  const current = getCurrentMonthYear();
  const [month, setMonth] = useState(current.month);
  const [year, setYear] = useState(current.year);
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    categoryId: "",
    limit_amount: "",
    month: currentMonth,
    year: currentYear,
  });

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [budgetRes, catRes, txRes] = await Promise.all([
        budgetApi.getAll({ month: month, year: year }),
        categoryApi.getAll(),
        transactionApi.getAll({ month, year }),
      ]);
      const expenseCats = catRes.data.filter(
        (c) => c.categoryType === "expense",
      );
      setBudgets(budgetRes.data);
      setCategories(expenseCats.map(mapCategory));
      setTransactions(txRes.data);
      if (!form.categoryId && expenseCats.length > 0) {
        setForm((prev) => ({ ...prev, categoryId: expenseCats[0].id }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    setForm((prev) => ({ ...prev, month, year }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, year]);

  const getSpent = (categoryId) =>
    transactions
      .filter(
        (t) => t.category_id === categoryId && t.transactionType === "expense",
      )
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await budgetApi.create({
        categoryId: form.categoryId,
        limit_amount: parseFloat(form.limit_amount),
        month: form.month,
        year: form.year,
      });
      setForm({
        categoryId: categories[0]?.id || "",
        limit_amount: "",
        month,
        year,
      });
      setShowForm(false);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="text-muted">Loading budgets...</div>;
  }

  return (
    <div>
      <PageHeader
        title="Budgets"
        description="Set monthly spending limits per category"
        action={
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            disabled={categories.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
            {showForm ? "Cancel" : "Set budget"}
          </button>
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

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {categories.length === 0 && (
        <div className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Create an expense category first before setting budgets.
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="min-w-[180px] flex-1">
            <label className="block text-sm font-medium text-ink">
              Category
            </label>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[140px]">
            <label className="block text-sm font-medium text-ink">
              Limit amount
            </label>
            <input
              required
              type="number"
              min="0"
              value={form.limit_amount}
              onChange={(e) =>
                setForm({ ...form, limit_amount: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              placeholder="500"
            />
          </div>
          <div className="min-w-[100px]">
            <label className="block text-sm font-medium text-ink">Month</label>
            <select
              value={form.month}
              onChange={(e) =>
                setForm({ ...form, month: Number(e.target.value) })
              }
              className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(currentYear, i).toLocaleString("en", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Save budget
          </button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {budgets.length === 0 ? (
          <p className="text-sm text-muted">No budgets set for this month.</p>
        ) : (
          budgets.map((budget) => {
            const category = mapCategory(budget.category);
            const spent = getSpent(budget.category_id);
            const limit = parseFloat(budget.limit_amount);
            const remaining = limit - spent;
            const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
            const overBudget = spent > limit;

            return (
              <div
                key={budget.budget_id}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium ${category?.color}`}
                    >
                      {category?.name}
                    </span>
                    <p className="mt-3 text-sm text-muted">
                      {new Date(budget.year, budget.month - 1).toLocaleString(
                        "en",
                        {
                          month: "long",
                          year: "numeric",
                        },
                      )}
                    </p>
                  </div>
                  <div
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${overBudget ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}
                  >
                    {overBudget ? "Over budget" : "On track"}
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-bold text-ink">
                      {formatCurrency(spent)}
                    </p>
                    <p className="text-sm text-muted">
                      of {formatCurrency(limit)}
                    </p>
                  </div>
                  <p
                    className={`text-sm font-medium ${remaining >= 0 ? "text-emerald-600" : "text-red-500"}`}
                  >
                    {remaining >= 0
                      ? `${formatCurrency(remaining)} left`
                      : `${formatCurrency(Math.abs(remaining))} over`}
                  </p>
                </div>

                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${overBudget ? "bg-red-500" : "bg-brand-500"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
