const express = require("express");
const { getDashboard, getReports } = require("../controller/report.controller");
const routerReports = express.Router();

routerReports.get("/dashboard", getDashboard);
routerReports.get("/", getReports);

module.exports = routerReports;
