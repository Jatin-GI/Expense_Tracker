const express = require("express");
const {
  createTransaction,
  getTransactions,
  deleteTransaction,
} = require("../controller/transaction.controller");
const {
  upload,
  previewImport,
  confirmImport,
  getImportHistory,
} = require("../controller/import.controller");
const routerTransaction = express.Router();

routerTransaction.post("/add", createTransaction);
routerTransaction.get("/get-all", getTransactions);
routerTransaction.delete("/delete/:id", deleteTransaction);

routerTransaction.post("/import/preview", upload.single("file"), previewImport);
routerTransaction.post("/import/confirm", confirmImport);
routerTransaction.get("/import/history", getImportHistory);

module.exports = routerTransaction;
