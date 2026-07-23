const User = require("../models/User");
const Expense = require("../models/Expense");
const { generateDueRecurringExpenses } = require("../utils/recurringExpense");

// @desc    Get dashboard summary data (Module 4 + Feature 5 advanced analytics)
// @route   GET /api/dashboard
// @access  Private
const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Materialize any recurring occurrences that have come due (Feature 4)
    await generateDueRecurringExpenses(userId);

    const user = await User.findById(userId);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    // Total expense (all time)
    const allExpenses = await Expense.find({ userId });
    const totalExpense = allExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Monthly expense (current month)
    const monthlyExpenses = await Expense.find({
      userId,
      date: { $gte: startOfMonth, $lte: endOfMonth },
    });
    const monthlyExpense = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Previous month expense (for trend comparison)
    const prevMonthExpenses = allExpenses.filter(
      (exp) => new Date(exp.date) >= startOfPrevMonth && new Date(exp.date) <= endOfPrevMonth
    );
    const prevMonthTotal = prevMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Budget remaining + budget alert level (Feature 3)
    const monthlyBudget = user.monthlyBudget || 0;
    const budgetRemaining = monthlyBudget - monthlyExpense;
    const budgetPercentage = monthlyBudget > 0 ? (monthlyExpense / monthlyBudget) * 100 : 0;
    let budgetAlertLevel = "safe";
    if (budgetPercentage >= 100) budgetAlertLevel = "exceeded";
    else if (budgetPercentage >= 90) budgetAlertLevel = "danger";
    else if (budgetPercentage >= 80) budgetAlertLevel = "warning";

    // Recent transactions (latest 5)
    const recentTransactions = await Expense.find({ userId })
      .sort({ date: -1, createdAt: -1 })
      .limit(5);

    // Category totals (current month) -> highest spending category + pie chart
    const categoryTotals = {};
    monthlyExpenses.forEach((exp) => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    let highestSpendingCategory = null;
    let highestCategoryAmount = 0;
    Object.entries(categoryTotals).forEach(([category, amount]) => {
      if (amount > highestCategoryAmount) {
        highestCategoryAmount = amount;
        highestSpendingCategory = category;
      }
    });

    const pieChartData = Object.entries(categoryTotals).map(([category, amount]) => ({
      category,
      amount,
    }));

    // Bar chart: last 6 months totals
    const barChartData = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0, 23, 59, 59, 999);

      const monthExpenses = allExpenses.filter(
        (exp) => new Date(exp.date) >= monthStart && new Date(exp.date) <= monthEnd
      );
      const monthTotal = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);

      barChartData.push({
        month: monthDate.toLocaleString("default", { month: "short", year: "2-digit" }),
        total: monthTotal,
      });
    }

    // Line chart: daily totals for current month
    const lineChartData = {};
    monthlyExpenses.forEach((exp) => {
      const day = new Date(exp.date).getDate();
      lineChartData[day] = (lineChartData[day] || 0) + exp.amount;
    });
    const lineChart = Object.entries(lineChartData)
      .map(([day, amount]) => ({ day: Number(day), amount }))
      .sort((a, b) => a.day - b.day);

    // Weekly chart: totals for each of the last 7 days (Feature 5)
    const weeklyChartData = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now);
      day.setDate(day.getDate() - i);
      day.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const dayTotal = allExpenses
        .filter((exp) => new Date(exp.date) >= day && new Date(exp.date) <= dayEnd)
        .reduce((sum, exp) => sum + exp.amount, 0);

      weeklyChartData.push({
        day: day.toLocaleDateString("en-IN", { weekday: "short" }),
        total: dayTotal,
      });
    }

    // Highest / lowest single expense (current month, falls back to all-time if no data this month)
    const poolForMinMax = monthlyExpenses.length > 0 ? monthlyExpenses : allExpenses;
    let highestExpense = null;
    let lowestExpense = null;
    poolForMinMax.forEach((exp) => {
      if (!highestExpense || exp.amount > highestExpense.amount) highestExpense = exp;
      if (!lowestExpense || exp.amount < lowestExpense.amount) lowestExpense = exp;
    });

    // Average daily expense (this month, based on days elapsed so far)
    const daysElapsedThisMonth = now.getDate();
    const averageDailyExpense = daysElapsedThisMonth > 0 ? monthlyExpense / daysElapsedThisMonth : 0;

    // Average monthly expense (based on the last 6 months bar chart)
    const monthsWithData = barChartData.filter((m) => m.total > 0).length || 1;
    const averageMonthlyExpense =
      barChartData.reduce((sum, m) => sum + m.total, 0) / monthsWithData;

    // Expense trend vs previous month
    let expenseTrendPercentage = 0;
    if (prevMonthTotal > 0) {
      expenseTrendPercentage = ((monthlyExpense - prevMonthTotal) / prevMonthTotal) * 100;
    } else if (monthlyExpense > 0) {
      expenseTrendPercentage = 100;
    }
    const expenseTrendDirection =
      expenseTrendPercentage > 0 ? "up" : expenseTrendPercentage < 0 ? "down" : "flat";

    res.status(200).json({
      totalExpense,
      monthlyExpense,
      budgetRemaining,
      monthlyBudget,
      budgetPercentage: Math.round(budgetPercentage * 100) / 100,
      budgetAlertLevel,
      recentTransactions,
      highestSpendingCategory,
      highestAmount: highestCategoryAmount,
      // Feature 5: advanced analytics
      highestExpense,
      lowestExpense,
      averageDailyExpense: Math.round(averageDailyExpense * 100) / 100,
      averageMonthlyExpense: Math.round(averageMonthlyExpense * 100) / 100,
      expenseTrend: {
        percentage: Math.round(Math.abs(expenseTrendPercentage) * 100) / 100,
        direction: expenseTrendDirection,
        previousMonthTotal: prevMonthTotal,
      },
      charts: {
        pie: pieChartData,
        bar: barChartData,
        line: lineChart,
        weekly: weeklyChartData,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardData };
