import { useEffect, useState } from "react";
import PageHeader from "../components/ui/PageHeader";
import { categoryApi } from "../services/api";
import { mapCategory } from "../utils/helpers";

const typeColors = {
  expense: "bg-red-50 text-red-600",
  income: "bg-emerald-50 text-emerald-600",
};

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", category_type: "expense" });

  const loadCategories = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await categoryApi.getAll();
      setCategories(res.data.map(mapCategory));
      setSummary(res.summary || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await categoryApi.create(form);
      setForm({ name: "", category_type: "expense" });
      setShowForm(false);
      loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await categoryApi.remove(id);
      loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const getCount = (type) => {
    const item = summary.find((s) => s.category_type === type);
    return item ? Number(item.count) : categories.filter((c) => c.categoryType === type).length;
  };

  if (loading) {
    return <div className="text-muted">Loading categories...</div>;
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Organize your transactions with custom categories"
        action={
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            {showForm ? "Cancel" : "Add category"}
          </button>
        }
      />

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted">Expense categories</p>
          <p className="mt-1 text-2xl font-bold text-ink">{getCount("expense")}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted">Income categories</p>
          <p className="mt-1 text-2xl font-bold text-ink">{getCount("income")}</p>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="min-w-[200px] flex-1">
            <label className="block text-sm font-medium text-ink">Category name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              placeholder="e.g. Entertainment"
            />
          </div>
          <div className="min-w-[160px]">
            <label className="block text-sm font-medium text-ink">Type</label>
            <select
              value={form.category_type}
              onChange={(e) => setForm({ ...form, category_type: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <button type="submit" className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
            Save
          </button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.length === 0 ? (
          <p className="text-sm text-muted">No categories yet. Add your first one.</p>
        ) : (
          categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className={`rounded-xl px-3 py-2 text-sm font-semibold ${category.color}`}>
                  {category.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-ink">{category.name}</p>
                  <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-medium capitalize ${typeColors[category.categoryType]}`}>
                    {category.categoryType}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(category.id)}
                className="rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-red-500"
                aria-label={`Delete ${category.name}`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
