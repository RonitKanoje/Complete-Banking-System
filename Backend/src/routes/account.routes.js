const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const accountController = require("../controllers/account.controller");

const router = express.Router();

/**
 * - POST /api/accounts
 * - Create a new accout
 * - Protected Route
 */

router.post(
  "/",
  authMiddleware.authMiddleWare,
  accountController.createAccountController,
);

/**
 * - GET /api/accounts
 * - Get all accounts of the user
 * - Protected Route
 */

router.get(
  "/",
  authMiddleware.authMiddleWare,
  accountController.getAllAccountsController,
);

/**
 * - GET /api/accounts/balance/:accountId
 * - Get account balance of the user
 * - Protected Route
 */

router.get(
  "/balance/:accountId",
  authMiddleware.authMiddleWare,
  accountController.getAccountBalanceController,
);

module.exports = router;
