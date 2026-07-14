import { useEffect, useState } from "react";
import PageHeader from "../components/ui/PageHeader";
import CsvImportPanel from "../components/CsvImportPanel";
import { categoryApi, transactionApi } from "../services/api";
import { formatCurrency, formatDate, mapCategory } from "../utils/helpers";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    description: "",
    amount: "",
    categoryId: "",
    transactionType: "expense",
    paymentMode: "card",
    date: new Date().toISOString().split("T")[0],
  });

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [txRes, catRes] = await Promise.all([
        transactionApi.getAll({ type: filter === "all" ? undefined : filter }),
        categoryApi.getAll(),
      ]);
      setTransactions(txRes.data);
      setCategories(catRes.data.map(mapCategory));
      if (!form.categoryId && catRes.data.length > 0) {
        setForm((prev) => ({ ...prev, categoryId: catRes.data[0].id }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filter]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await transactionApi.create({
        categoryId: form.categoryId,
        amount: parseFloat(form.amount),
        transactionType: form.transactionType,
        paymentMode: form.paymentMode,
        description: form.description,
        date: form.date,
      });
      setShowForm(false);
      setForm({
        description: "",
        amount: "",
        categoryId: categories[0]?.id || "",
        transactionType: "expense",
        paymentMode: "card",
        date: new Date().toISOString().split("T")[0],
      });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading && transactions.length === 0) {
    return <div className="text-muted">Loading transactions...</div>;
  }

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="View and manage all your income and expenses"
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { setShowImport(!showImport); setShowForm(false); }}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-slate-50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              {showImport ? "Cancel import" : "Import CSV"}
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(!showForm); setShowImport(false); }}
              disabled={categories.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              {showForm ? "Cancel" : "Add transaction"}
            </button>
          </div>
        }
      />

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {categories.length === 0 && (
        <div className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Create a category first before adding transactions.
        </div>
      )}

      {showImport && (
        <CsvImportPanel
          categories={categories}
          onImported={loadData}
          onClose={() => setShowImport(false)}
        />
      )}

      {showForm && (
        <form onSubmit={handleAdd} className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-ink">New transaction</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-ink">Description</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                placeholder="What was this for?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Amount</label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Category</label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Type</label>
              <select
                value={form.transactionType}
                onChange={(e) => setForm({ ...form, transactionType: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Payment mode</label>
              <select
                value={form.paymentMode}
                onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="bank">Bank transfer</option>
                <option value="upi">UPI</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Save transaction
          </button>
        </form>
      )}

      <div className="mb-4 flex gap-2">
        {["all", "income", "expense"].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setFilter(type)}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
              filter === type
                ? "bg-brand-600 text-white"
                : "bg-white text-muted ring-1 ring-border hover:text-ink"
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-slate-50">
            <tr>
              <th className="px-6 py-3 font-medium text-muted">Description</th>
              <th className="px-6 py-3 font-medium text-muted">Category</th>
              <th className="px-6 py-3 font-medium text-muted">Date</th>
              <th className="px-6 py-3 font-medium text-muted">Payment</th>
              <th className="px-6 py-3 text-right font-medium text-muted">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-muted">
                  No transactions found.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => {
                const category = mapCategory(tx.category);
                const isIncome = tx.transactionType === "income";
                return (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-ink">{tx.description || "—"}</p>
                      {tx.source === "bank_csv" && tx.bank_name && (
                        <span className="mt-1 inline-block rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium uppercase text-blue-600">
                          {tx.bank_name} import
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-lg px-2.5 py-1 text-xs font-medium ${category?.color}`}>
                        {category?.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted">{formatDate(tx.date)}</td>
                    <td className="px-6 py-4 capitalize text-muted">{tx.paymentMode}</td>
                    <td className={`px-6 py-4 text-right font-semibold ${isIncome ? "text-emerald-600" : "text-ink"}`}>
                      {isIncome ? "+" : "-"}{formatCurrency(tx.amount)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
