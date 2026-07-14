const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Category = sequelize.define(
  "Category",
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
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    categoryType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: "category_type",
    },
  },
  {
    timestamps: true,
    tableName: "category",
  },
);

module.exports = Category;
