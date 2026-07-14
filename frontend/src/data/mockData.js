export const categories = [
  { id: "1", name: "Food & Dining", categoryType: "expense", color: "bg-orange-100 text-orange-700" },
  { id: "2", name: "Transport", categoryType: "expense", color: "bg-blue-100 text-blue-700" },
  { id: "3", name: "Shopping", categoryType: "expense", color: "bg-pink-100 text-pink-700" },
  { id: "4", name: "Bills", categoryType: "expense", color: "bg-red-100 text-red-700" },
  { id: "5", name: "Salary", categoryType: "income", color: "bg-emerald-100 text-emerald-700" },
  { id: "6", name: "Freelance", categoryType: "income", color: "bg-violet-100 text-violet-700" },
];

export const transactions = [
  { id: "1", categoryId: "1", amount: 45.5, transactionType: "expense", paymentMode: "card", description: "Lunch at cafe", date: "2026-07-10" },
  { id: "2", categoryId: "2", amount: 12.0, transactionType: "expense", paymentMode: "cash", description: "Metro ride", date: "2026-07-09" },
  { id: "3", categoryId: "5", amount: 3200.0, transactionType: "income", paymentMode: "bank", description: "Monthly salary", date: "2026-07-01" },
  { id: "4", categoryId: "3", amount: 89.99, transactionType: "expense", paymentMode: "card", description: "New shoes", date: "2026-07-08" },
  { id: "5", categoryId: "4", amount: 65.0, transactionType: "expense", paymentMode: "bank", description: "Electric bill", date: "2026-07-05" },
  { id: "6", categoryId: "6", amount: 450.0, transactionType: "income", paymentMode: "bank", description: "Design project", date: "2026-07-07" },
  { id: "7", categoryId: "1", amount: 28.0, transactionType: "expense", paymentMode: "upi", description: "Groceries", date: "2026-07-11" },
  { id: "8", categoryId: "2", amount: 35.0, transactionType: "expense", paymentMode: "card", description: "Fuel", date: "2026-07-06" },
];

export const budgets = [
  { id: 1, categoryId: "1", limit_amount: 300, month: 7, year: 2026 },
  { id: 2, categoryId: "2", limit_amount: 150, month: 7, year: 2026 },
  { id: 3, categoryId: "3", limit_amount: 200, month: 7, year: 2026 },
  { id: 4, categoryId: "4", limit_amount: 250, month: 7, year: 2026 },
];

export function getCategoryById(id) {
  return categories.find((c) => c.id === id);
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getMonthlyStats() {
  const income = transactions
    .filter((t) => t.transactionType === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.transactionType === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  return { income, expenses, balance: income - expenses };
}

export function getSpendingByCategory() {
  return categories
    .filter((c) => c.categoryType === "expense")
    .map((category) => {
      const spent = transactions
        .filter((t) => t.categoryId === category.id && t.transactionType === "expense")
        .reduce((sum, t) => sum + t.amount, 0);
      const budget = budgets.find((b) => b.categoryId === category.id);
      return { category, spent, limit: budget?.limit_amount ?? 0 };
    });
}
