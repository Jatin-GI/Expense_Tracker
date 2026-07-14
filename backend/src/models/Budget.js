const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Budget = sequelize.define(
  "Budget",
  {
    budget_id: {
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
    limit_amount: {
      type: DataTypes.DECIMAL(10, 2),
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
  },
  {
    tableName: "budgets",
    timestamps: true,

    indexes: [
      {
        unique: true,
        fields: ["user_id", "category_id", "month", "year"],
      },
    ],
  },
);

module.exports = Budget;
