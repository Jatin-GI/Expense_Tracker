const sequelize = require("../config/db");
const User = require("./User");
const Transaction = require("./Transaction");
const Budget = require("./Budget");
const Category = require("./Category");
const BankStatementImport = require("./BankStatementImport");

// User 1 ────< Transaction, Budget, Category
User.hasMany(Transaction, { foreignKey: "user_id", onDelete: "CASCADE", as: "transactions" });
User.hasMany(Budget, { foreignKey: "user_id", onDelete: "CASCADE", as: "budgets" });
User.hasMany(Category, { foreignKey: "user_id", onDelete: "CASCADE", as: "categories" });

// Category 1 ────< Transaction, Budget
Category.hasMany(Transaction, { foreignKey: "category_id", onDelete: "CASCADE", as: "transactions" });
Category.hasMany(Budget, { foreignKey: "category_id", onDelete: "CASCADE", as: "budgets" });

Transaction.belongsTo(User, { foreignKey: "user_id" });
Transaction.belongsTo(Category, { foreignKey: "category_id" });

Budget.belongsTo(User, { foreignKey: "user_id" });
Budget.belongsTo(Category, { foreignKey: "category_id" });

Category.belongsTo(User, { foreignKey: "user_id" });

User.hasMany(BankStatementImport, { foreignKey: "user_id", onDelete: "CASCADE", as: "imports" });
BankStatementImport.hasMany(Transaction, { foreignKey: "import_id", onDelete: "CASCADE", as: "transactions" });
Transaction.belongsTo(BankStatementImport, { foreignKey: "import_id" });

module.exports = {
  sequelize,
  User,
  Transaction,
  Budget,
  Category,
  BankStatementImport,
};
