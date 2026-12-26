const express = require("express");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

/**
 * - Routes require
 */
const authRouter = require("./routes/auth.route");
const accountRouter = require("./routes/account.routes");
const transactionRoutes = require("./routes/transaction.route");

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to Banking System API",
  });
});

/**
 * - Use routes
 */
app.use("/api/auth", authRouter);
app.use("/api/accounts", accountRouter);
app.use("/api/transactions", transactionRoutes);

module.exports = app;
