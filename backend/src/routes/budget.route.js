const express = require("express");
const { createTBudget, getBudget } = require("../controller/budget.controller");
const routerBudget = express.Router();

routerBudget.post("/add", createTBudget);
routerBudget.get("/get-all", getBudget);

module.exports = routerBudget;
