const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Transaction = sequelize.define(
  "Transaction",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    category_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    transactionType: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "transaction_type",
    },
    paymentMode: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "payment_mode",
    },
    description: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    source: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "manual",
    },
    bank_name: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    import_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    tableName: "transaction",
  },
);

module.exports = Transaction;
