const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const BankStatementImport = sequelize.define(
  "BankStatementImport",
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
    bank_name: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    month: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    file_name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    total_rows: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    imported_rows: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    timestamps: true,
    tableName: "bank_statement_imports",
  },
);

module.exports = BankStatementImport;
