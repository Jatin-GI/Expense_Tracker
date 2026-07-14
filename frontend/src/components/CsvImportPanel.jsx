import { useState } from "react";
import { transactionApi } from "../services/api";
import { formatCurrency, formatDate, getCurrentMonthYear, mapCategory } from "../utils/helpers";

const BANKS = [
  { id: "hdfc", label: "HDFC Bank" },
  { id: "icici", label: "ICICI Bank" },
  { id: "sbi", label: "SBI" },
  { id: "axis", label: "Axis Bank" },
  { id: "generic", label: "Other / Generic CSV" },
];

export default function CsvImportPanel({ categories, onImported, onClose }) {
  const { month: defaultMonth, year: defaultYear } = getCurrentMonthYear();
  const [bank, setBank] = useState("hdfc");
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState("upload");

  const handlePreview = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a CSV file");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bank", bank);
      formData.append("month", month);
      formData.append("year", year);

      const res = await transactionApi.previewImport(formData);
      setPreview(res.data);
      setRows(res.data.transactions);
      setStep("preview");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateRow = (index, field, value) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError("");
    try {
      await transactionApi.confirmImport({
        bank: preview.bank,
        month: preview.month || month,
        year: preview.year || year,
        fileName: preview.fileName,
        transactions: rows.map(({ date, description, amount, transactionType, categoryId, suggestedCategory }) => ({
          date,
          description,
          amount,
          transactionType,
          categoryId,
          suggestedCategory,
        })),
      });
      onImported();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const categoryOptions = categories.length > 0 ? categories : preview?.categories || [];

  return (
    <div className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink">Import bank statement (CSV)</h2>
          <p className="mt-1 text-sm text-muted">
            Upload your monthly bank CSV — transactions are auto-categorized
          </p>
        </div>
        <button type="button" onClick={onClose} className="text-sm text-muted hover:text-ink">
          Close
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {step === "upload" && (
        <form onSubmit={handlePreview} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-sm font-medium text-ink">Bank</label>
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              >
                {BANKS.map((b) => (
                  <option key={b.id} value={b.id}>{b.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Month</label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(year, i).toLocaleString("en", { month: "long" })}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Year</label>
              <input
                type="number"
                min="2000"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">CSV file</label>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-1.5 w-full rounded-xl border border-border px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-brand-700"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? "Parsing..." : "Preview transactions"}
          </button>
        </form>
      )}

      {step === "preview" && preview && (
        <div>
          <div className="mb-4 flex flex-wrap gap-3 text-sm">
            <span className="rounded-lg bg-slate-100 px-3 py-1 font-medium text-ink">
              {BANKS.find((b) => b.id === preview.bank)?.label || preview.bank}
            </span>
            <span className="rounded-lg bg-slate-100 px-3 py-1 text-muted">
              {new Date(preview.year || year, (preview.month || month) - 1).toLocaleString("en", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <span className="rounded-lg bg-brand-50 px-3 py-1 font-medium text-brand-700">
              {rows.length} transactions found
            </span>
          </div>

          <div className="max-h-96 overflow-auto rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 border-b border-border bg-slate-50">
                <tr>
                  <th className="px-4 py-2 font-medium text-muted">Date</th>
                  <th className="px-4 py-2 font-medium text-muted">Description</th>
                  <th className="px-4 py-2 font-medium text-muted">Type</th>
                  <th className="px-4 py-2 font-medium text-muted">Category</th>
                  <th className="px-4 py-2 text-right font-medium text-muted">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row, index) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2 text-muted">{formatDate(row.date)}</td>
                    <td className="max-w-[200px] truncate px-4 py-2 font-medium text-ink" title={row.description}>
                      {row.description}
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={row.transactionType}
                        onChange={(e) => updateRow(index, "transactionType", e.target.value)}
                        className="rounded-lg border border-border px-2 py-1 text-xs"
                      >
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                      </select>
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={row.categoryId || ""}
                        onChange={(e) => updateRow(index, "categoryId", e.target.value)}
                        className="max-w-[140px] rounded-lg border border-border px-2 py-1 text-xs"
                      >
                        <option value="">Auto: {row.suggestedCategory}</option>
                        {categoryOptions
                          .filter((c) => c.categoryType === row.transactionType)
                          .map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                      </select>
                    </td>
                    <td className={`px-4 py-2 text-right font-semibold ${row.transactionType === "income" ? "text-emerald-600" : "text-ink"}`}>
                      {row.transactionType === "income" ? "+" : "-"}
                      {formatCurrency(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setStep("upload")}
              className="rounded-xl border border-border px-6 py-2.5 text-sm font-medium text-muted hover:bg-slate-50"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading}
              className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {loading ? "Importing..." : `Import ${rows.length} transactions`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
