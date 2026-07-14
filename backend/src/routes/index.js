const express = require("express");
const routerAuth = require("./auth.routes");
const routerCategory = require("./category.routes");
const authenticate = require("../middleware/auth.middleware");
const routerTransaction = require("./transaction.routes");
const routerBudget = require("./budget.route");
const routerReports = require("./report.routes");
const router = express.Router();

router.use("/auth", routerAuth);
router.use("/category", authenticate, routerCategory);
router.use("/transaction", authenticate, routerTransaction);
router.use("/budget", authenticate, routerBudget);
router.use("/reports", authenticate, routerReports);

module.exports = router;
