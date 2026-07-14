const { Op } = require("sequelize");
const { Transaction, Category } = require("../models");

const createTransaction = async (req, res) => {
  try {
    const user_id = req.user.id;
    const {
      categoryId,
      amount,
      transactionType,
      paymentMode,
      description,
      date,
    } = req.body;

    if (!user_id) {
      return res.status(400).json({ message: "User Not found" });
    }

    if (!categoryId || !amount || !transactionType || !paymentMode) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const category = await Category.findOne({
      where: { id: categoryId, user_id },
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const created = await Transaction.create({
      user_id,
      category_id: categoryId,
      amount,
      transactionType,
      paymentMode,
      description: description || null,
      date: date || new Date().toISOString().split("T")[0],
    });

    const result = await Transaction.findByPk(created.id, {
      include: [{ model: Category, attributes: ["id", "name", "categoryType"] }],
    });

    return res.status(200).json({
      message: "Transaction created",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const getTransactions = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { type, month, year } = req.query;
    const where = { user_id };

    if (type && type !== "all" && type !== "undefined") {
      where.transactionType = type;
    }

    if (month && year) {
      const m = Number(month);
      const y = Number(year);
      const start = `${y}-${String(m).padStart(2, "0")}-01`;
      const endDate = new Date(y, m, 0);
      const end = `${y}-${String(m).padStart(2, "0")}-${String(endDate.getDate()).padStart(2, "0")}`;
      where.date = { [Op.between]: [start, end] };
    }

    const transactions = await Transaction.findAll({
      where,
      include: [{ model: Category, attributes: ["id", "name", "categoryType"] }],
      order: [["date", "DESC"], ["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Transactions fetched successfully",
      data: transactions,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    await transaction.destroy();

    return res.status(200).json({ message: "Transaction deleted successfully" });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = { createTransaction, getTransactions, deleteTransaction };
