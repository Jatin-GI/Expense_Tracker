const CATEGORY_COLORS = [
  "bg-orange-100 text-orange-700",
  "bg-blue-100 text-blue-700",
  "bg-pink-100 text-pink-700",
  "bg-red-100 text-red-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-700",
  "bg-cyan-100 text-cyan-700",
];

export function getCategoryColor(id, categoryType) {
  if (!id) {
    return categoryType === "income"
      ? "bg-emerald-100 text-emerald-700"
      : "bg-slate-100 text-slate-700";
  }
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CATEGORY_COLORS[Math.abs(hash) % CATEGORY_COLORS.length];
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export function formatDate(date) {
  if (!date) return "";
  return String(date).split("T")[0];
}

export function getCurrentMonthYear() {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

export function mapCategory(category) {
  if (!category) return null;
  return {
    ...category,
    color: getCategoryColor(category.id, category.categoryType),
  };
}
