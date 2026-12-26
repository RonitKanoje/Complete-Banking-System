const { accountModel } = require("../models/account.model");

async function createAccountController(req, res, next) {
  const user = req.user;

  const account = await accountModel.create({
    user: user._id,
  });

  res.status(201).json({
    account,
  });
}

async function getAllAccountsController(req, res, next) {
  const accounts = await accountModel.find({ user: req.user._id });

  res.status(200).json({
    accounts,
  }); 
}

async function getAccountBalanceController(req, res) {

  const accountId = req.params.accountId;

  const account = await accountModel.findOne({ user: req.user._id, _id: accountId });

  if (!account) {
    return res.status(404).json({
      message: "Account not found",
    });
  }

  const balance = await account.getBalance();
  


}


module.exports = {
  createAccountController,
  getAllAccountsController,
  getAccountBalanceController,
};
