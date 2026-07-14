const { Op } = require("sequelize");
const { Transaction, Category, Budget } = require("../models");
const { getMonthDateRange } = require("../utils/dateRange");

const sumByType = (items, type) =>
  items
    .filter((t) => t.transactionType === type)
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const month = req.query.month ? Number(req.query.month) : now.getMonth() + 1;
    const year = req.query.year ? Number(req.query.year) : now.getFullYear();
    const { start, end } = getMonthDateRange(month, year);

    const [transactions, budgets, categories] = await Promise.all([
      Transaction.findAll({
        where: { user_id: userId, date: { [Op.between]: [start, end] } },
        include: [{ model: Category, attributes: ["id", "name", "categoryType"] }],
        order: [["date", "DESC"]],
      }),
      Budget.findAll({
        where: { user_id: userId, month, year },
        include: [{ model: Category, attributes: ["id", "name", "categoryType"] }],
      }),
      Category.findAll({ where: { user_id: userId } }),
    ]);

    const income = sumByType(transactions, "income");
    const expenses = sumByType(transactions, "expense");

    const spendingByCategory = categories
      .filter((c) => c.categoryType === "expense")
      .map((category) => {
        const spent = transactions
          .filter((t) => t.category_id === category.id && t.transactionType === "expense")
          .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const budget = budgets.find((b) => b.category_id === category.id);
        return {
          category,
          spent,
          limit: budget ? parseFloat(budget.limit_amount) : 0,
        };
      })
      .filter((item) => item.spent > 0 || item.limit > 0);

    return res.status(200).json({
      message: "Dashboard data fetched successfully",
      data: {
        month,
        year,
        stats: { income, expenses, balance: income - expenses },
        recentTransactions: transactions.slice(0, 5),
        spendingByCategory,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const getReports = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const month = req.query.month ? Number(req.query.month) : now.getMonth() + 1;
    const year = req.query.year ? Number(req.query.year) : now.getFullYear();
    const { start, end, daysInMonth } = getMonthDateRange(month, year);

    const transactions = await Transaction.findAll({
      where: { user_id: userId, date: { [Op.between]: [start, end] } },
      include: [{ model: Category, attributes: ["id", "name", "categoryType"] }],
    });

    const categories = await Category.findAll({ where: { user_id: userId } });
    const income = sumByType(transactions, "income");
    const expenses = sumByType(transactions, "expense");
    const balance = income - expenses;

    const spendingByCategory = categories
      .filter((c) => c.categoryType === "expense")
      .map((category) => {
        const spent = transactions
          .filter((t) => t.category_id === category.id && t.transactionType === "expense")
          .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        return { category, spent };
      })
      .filter((item) => item.spent > 0);

    const paymentBreakdown = transactions.reduce((acc, tx) => {
      acc[tx.paymentMode] = (acc[tx.paymentMode] ?? 0) + parseFloat(tx.amount);
      return acc;
    }, {});

    const categoryTotals = categories
      .map((cat) => {
        const total = transactions
          .filter((t) => t.category_id === cat.id)
          .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        return { category: cat, total };
      })
      .filter((item) => item.total > 0);

    const monthlyTrend = [];
    for (let i = 4; i >= 0; i--) {
      const d = new Date(year, month - 1 - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      const { start: mStart, end: mEnd } = getMonthDateRange(m, y);

      const monthTx = await Transaction.findAll({
        where: { user_id: userId, date: { [Op.between]: [mStart, mEnd] } },
      });

      monthlyTrend.push({
        month: d.toLocaleString("en", { month: "short" }),
        income: sumByType(monthTx, "income"),
        expenses: sumByType(monthTx, "expense"),
      });
    }

    return res.status(200).json({
      message: "Reports fetched successfully",
      data: {
        stats: {
          income,
          expenses,
          balance,
          savingsRate: income > 0 ? Math.round((balance / income) * 100) : 0,
          avgDailySpend: expenses / daysInMonth,
          transactionCount: transactions.length,
        },
        spendingByCategory,
        paymentBreakdown,
        categoryTotals,
        monthlyTrend,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = { getDashboard, getReports };
