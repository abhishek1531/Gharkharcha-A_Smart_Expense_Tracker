const Expense = require("../models/Expense");
const { generateDueRecurringExpenses, computeNextDate } = require("../utils/recurringExpense");

// @desc    Get all expenses for logged-in user (with search, filter, sort - Module 6)
// @route   GET /api/expenses
// @access  Private
const getExpenses = async (req, res, next) => {
  try {
    // Materialize any recurring occurrences that have come due (Feature 4)
    await generateDueRecurringExpenses(req.user._id);

    const { search, category, date, month, sort } = req.query;

    const query = { userId: req.user._id };

    // Search by expense name/title
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by exact date (YYYY-MM-DD)
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    // Filter by month (YYYY-MM)
    if (month) {
      const [year, mon] = month.split("-").map(Number);
      const start = new Date(year, mon - 1, 1);
      const end = new Date(year, mon, 0, 23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    // Sorting
    let sortOption = { date: -1 }; // default: latest first
    if (sort === "oldest") sortOption = { date: 1 };
    if (sort === "highest") sortOption = { amount: -1 };
    if (sort === "lowest") sortOption = { amount: 1 };

    const expenses = await Expense.find(query).sort(sortOption);

    res.status(200).json(expenses);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single expense
// @route   GET /api/expenses/:id
// @access  Private
const getExpenseById = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }
    res.status(200).json(expense);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new expense
// @route   POST /api/expense
// @access  Private
const createExpense = async (req, res, next) => {
  try {
    const {
      title,
      amount,
      category,
      paymentMethod,
      date,
      notes,
      isRecurring,
      recurringFrequency,
      recurringEndDate,
    } = req.body;

    const expenseDate = date ? new Date(date) : new Date();
    const recurring = Boolean(isRecurring) && ["weekly", "monthly", "yearly"].includes(recurringFrequency);

    const expense = await Expense.create({
      title,
      amount,
      category,
      paymentMethod,
      date: expenseDate,
      notes,
      userId: req.user._id,
      isRecurring: recurring,
      recurringFrequency: recurring ? recurringFrequency : null,
      recurringEndDate: recurring && recurringEndDate ? new Date(recurringEndDate) : null,
      nextRecurringDate: recurring ? computeNextDate(expenseDate, recurringFrequency) : null,
    });

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an expense
// @route   PUT /api/expense/:id
// @access  Private
const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    const {
      title,
      amount,
      category,
      paymentMethod,
      date,
      notes,
      isRecurring,
      recurringFrequency,
      recurringEndDate,
    } = req.body;

    expense.title = title ?? expense.title;
    expense.amount = amount ?? expense.amount;
    expense.category = category ?? expense.category;
    expense.paymentMethod = paymentMethod ?? expense.paymentMethod;
    expense.date = date ?? expense.date;
    expense.notes = notes ?? expense.notes;

    if (isRecurring !== undefined) {
      const recurring = Boolean(isRecurring) && ["weekly", "monthly", "yearly"].includes(recurringFrequency);
      expense.isRecurring = recurring;
      expense.recurringFrequency = recurring ? recurringFrequency : null;
      expense.recurringEndDate = recurring && recurringEndDate ? new Date(recurringEndDate) : null;
      expense.nextRecurringDate = recurring ? computeNextDate(expense.date, recurringFrequency) : null;
    }

    const updatedExpense = await expense.save();

    res.status(200).json(updatedExpense);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an expense
// @route   DELETE /api/expense/:id
// @access  Private
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    await expense.deleteOne();

    res.status(200).json({ message: "Expense deleted successfully", id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// @desc    Export all of the user's expenses as a CSV file (Feature 6)
// @route   GET /api/expenses/export/csv
// @access  Private
const exportExpensesCSV = async (req, res, next) => {
  try {
    await generateDueRecurringExpenses(req.user._id);

    const expenses = await Expense.find({ userId: req.user._id }).sort({ date: -1 });

    const escapeCsv = (value) => {
      const str = String(value ?? "");
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const header = ["Date", "Title", "Category", "Amount", "Payment Method", "Recurring", "Notes"];
    const rows = expenses.map((exp) => [
      new Date(exp.date).toISOString().split("T")[0],
      exp.title,
      exp.category,
      exp.amount,
      exp.paymentMethod,
      exp.isRecurring ? exp.recurringFrequency : "No",
      exp.notes,
    ]);

    const csv = [header, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="gharkharcha-expenses-${Date.now()}.csv"`);
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  exportExpensesCSV,
};
