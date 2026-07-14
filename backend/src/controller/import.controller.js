const multer = require("multer");
const { Op } = require("sequelize");
const { Transaction, Category, BankStatementImport } = require("../models");
const { parseBankCsv, BANKS } = require("../utils/csvParser");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.toLowerCase().endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"));
    }
  },
});

const getOrCreateCategory = async (userId, name, categoryType) => {
  let category = await Category.findOne({
    where: { user_id: userId, name: { [Op.iLike]: name } },
  });

  if (!category) {
    category = await Category.create({
      user_id: userId,
      name,
      categoryType,
    });
  }

  return category;
};

const ensureDefaultCategories = async (userId) => {
  const defaults = [
    { name: "General Expense", categoryType: "expense" },
    { name: "Other Income", categoryType: "income" },
    { name: "Food & Dining", categoryType: "expense" },
    { name: "Transport", categoryType: "expense" },
    { name: "Shopping", categoryType: "expense" },
    { name: "Bills", categoryType: "expense" },
    { name: "Salary", categoryType: "income" },
    { name: "Cash Withdrawal", categoryType: "expense" },
    { name: "Transfers", categoryType: "expense" },
  ];

  for (const cat of defaults) {
    await getOrCreateCategory(userId, cat.name, cat.categoryType);
  }
};

const previewImport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "CSV file is required" });
    }

    const { bank = "generic", month, year } = req.body;
    const bankName = String(bank).toLowerCase();

    if (!BANKS.includes(bankName)) {
      return res.status(400).json({ message: "Invalid bank selected" });
    }

    const parsed = parseBankCsv(req.file.buffer, bankName);

    if (!parsed.length) {
      return res.status(400).json({
        message: "No valid transactions found in CSV. Check bank format and file content.",
      });
    }

    await ensureDefaultCategories(req.user.id);
    const categories = await Category.findAll({ where: { user_id: req.user.id } });

    const enriched = parsed.map((tx, index) => {
      const matchedCategory = categories.find(
        (c) => c.name.toLowerCase() === tx.suggestedCategory.toLowerCase(),
      );
      return {
        id: `preview-${index}`,
        date: tx.date,
        description: tx.description,
        amount: tx.amount,
        transactionType: tx.transactionType,
        paymentMode: "bank",
        suggestedCategory: tx.suggestedCategory,
        categoryId: matchedCategory?.id || null,
      };
    });

    return res.status(200).json({
      message: "CSV parsed successfully",
      data: {
        bank: bankName,
        month: month ? Number(month) : null,
        year: year ? Number(year) : null,
        fileName: req.file.originalname,
        totalRows: enriched.length,
        transactions: enriched,
        categories,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to parse CSV",
      error: error.message,
    });
  }
};

const confirmImport = async (req, res) => {
  try {
    const { bank, month, year, fileName, transactions } = req.body;

    if (!bank || !month || !year || !transactions?.length) {
      return res.status(400).json({
        message: "Bank, month, year and transactions are required",
      });
    }

    const importRecord = await BankStatementImport.create({
      user_id: req.user.id,
      bank_name: bank,
      month: Number(month),
      year: Number(year),
      file_name: fileName || "statement.csv",
      total_rows: transactions.length,
    });

    const categories = await Category.findAll({ where: { user_id: req.user.id } });
    const created = [];
    let skipped = 0;

    for (const tx of transactions) {
      let categoryId = tx.categoryId;

      if (!categoryId && tx.suggestedCategory) {
        const cat = await getOrCreateCategory(
          req.user.id,
          tx.suggestedCategory,
          tx.transactionType === "income" ? "income" : "expense",
        );
        categoryId = cat.id;
      }

      const category = categories.find((c) => c.id === categoryId);
      if (!categoryId) {
        const fallback = await getOrCreateCategory(
          req.user.id,
          tx.transactionType === "income" ? "Other Income" : "General Expense",
          tx.transactionType === "income" ? "income" : "expense",
        );
        categoryId = fallback.id;
      }

      const existing = await Transaction.findOne({
        where: {
          user_id: req.user.id,
          date: tx.date,
          amount: tx.amount,
          description: tx.description,
        },
      });

      if (existing) {
        skipped++;
        continue;
      }

      const record = await Transaction.create({
        user_id: req.user.id,
        category_id: categoryId,
        amount: tx.amount,
        transactionType: tx.transactionType,
        paymentMode: "bank",
        description: tx.description,
        date: tx.date,
        source: "bank_csv",
        bank_name: bank,
        import_id: importRecord.id,
      });

      created.push(record);
    }

    await importRecord.update({ imported_rows: created.length });

    return res.status(200).json({
      message: "Bank statement imported successfully",
      data: {
        importId: importRecord.id,
        imported: created.length,
        skipped,
        total: transactions.length,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to import transactions",
      error: error.message,
    });
  }
};

const getImportHistory = async (req, res) => {
  try {
    const imports = await BankStatementImport.findAll({
      where: { user_id: req.user.id },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      message: "Import history fetched",
      data: imports,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = { upload, previewImport, confirmImport, getImportHistory };
