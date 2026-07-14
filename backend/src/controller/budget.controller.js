const { Op } = require("sequelize");
const { Budget, Category } = require("../models");

const createTBudget = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { categoryId, limit_amount, month, year } = req.body;

    if (!user_id) {
      return res.status(400).json({
        message: "User Not found",
      });
    }

    if (!categoryId || !limit_amount || !month || !year) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const craete = await Budget.create({
      user_id: user_id,
      category_id: categoryId,
      limit_amount: limit_amount,
      month: month,
      year: year,
    });

    if (!craete) {
      return res.status(400).json({
        message: "Transaction not created",
      });
    }

    return res.status(200).json({
      message: "Transaction craeted",
      data: craete,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
const getBudget = async (req, res) => {
  try {
    const userId = req.user.id;
    const currentDate = new Date();

    const month = req.query.month
      ? Number(req.query.month)
      : currentDate.getMonth() + 1;

    const year = req.query.year
      ? Number(req.query.year)
      : currentDate.getFullYear();

    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return res.status(400).json({
        message: "Month must be between 1 and 12.",
      });
    }

    if (!Number.isInteger(year) || year < 2000) {
      return res.status(400).json({
        message: "Invalid year.",
      });
    }

    const budgets = await Budget.findAll({
      where: {
        user_id: userId,
        month,
        year,
      },
      include: [{ model: Category, attributes: ["id", "name", "categoryType"] }],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Budgets fetched successfully.",
      data: budgets,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error.",
      error: error.message,
    });
  }
};

module.exports = { createTBudget, getBudget };
