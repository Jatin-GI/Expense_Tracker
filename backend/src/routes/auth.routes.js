const express = require("express");
const { signup, login, getMe, updateProfile } = require("../controller/auth.controller");
const authenticate = require("../middleware/auth.middleware");
const routerAuth = express.Router();

routerAuth.post("/signup", signup);
routerAuth.post("/login", login);
routerAuth.get("/me", authenticate, getMe);
routerAuth.put("/profile", authenticate, updateProfile);

module.exports = routerAuth;
