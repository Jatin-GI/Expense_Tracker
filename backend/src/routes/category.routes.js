const express = require("express");
const {
  createCategory,
  getCategories,
  deleteCategory,
} = require("../controller/category.controller");
const routerCategory = express.Router();

routerCategory.post("/add", createCategory);
routerCategory.get("/", getCategories);
routerCategory.delete("/delete/:id", deleteCategory);

module.exports = routerCategory;
