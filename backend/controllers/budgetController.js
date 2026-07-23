const User = require("../models/User");
const Expense = require("../models/Expense");
const { generateDueRecurringExpenses } = require("../utils/recurringExpense");

// @desc    Get monthly budget details (Module 5 + Feature 3 alerts)
// @route   GET /api/budget
// @access  Private
const getBudget = async (req, res, next) => {
  try {
    await generateDueRecurringExpenses(req.user._id);

    const user = await User.findById(req.user._id);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const expenses = await Expense.find({
      userId: req.user._id,
      date: { $gte: startOfMonth, $lte: endOfMonth },
    });

    const budgetUsed = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const monthlyBudget = user.monthlyBudget || 0;
    const budgetRemaining = monthlyBudget - budgetUsed;
    // Uncapped percentage so the UI can show "120% used" when the budget is exceeded (Feature 3)
    const budgetPercentage = monthlyBudget > 0 ? (budgetUsed / monthlyBudget) * 100 : 0;

    let budgetAlertLevel = "safe";
    if (budgetPercentage >= 100) budgetAlertLevel = "exceeded";
    else if (budgetPercentage >= 90) budgetAlertLevel = "danger";
    else if (budgetPercentage >= 80) budgetAlertLevel = "warning";

    res.status(200).json({
      monthlyBudget,
      budgetUsed,
      budgetRemaining,
      budgetPercentage: Math.round(budgetPercentage * 100) / 100,
      budgetAlertLevel,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Set/update monthly budget
// @route   PUT /api/budget
// @access  Private
const updateBudget = async (req, res, next) => {
  try {
    const { monthlyBudget } = req.body;

    if (monthlyBudget === undefined || monthlyBudget < 0) {
      return res.status(400).json({ message: "Valid monthly budget is required" });
    }

    const user = await User.findById(req.user._id);
    user.monthlyBudget = monthlyBudget;
    await user.save();

    res.status(200).json({ monthlyBudget: user.monthlyBudget });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBudget, updateBudget };
