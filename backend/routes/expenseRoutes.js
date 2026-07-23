const express = require("express");
const {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  exportExpensesCSV,
} = require("../controllers/expenseController");
const { protect } = require("../middleware/authMiddleware");
const { expenseValidation } = require("../validators/expenseValidator");
const validateRequest = require("../validators/validateRequest");

const router = express.Router();

// GET /api/expenses - list with search/filter/sort (Module 6)
router.get("/expenses", protect, getExpenses);

// GET /api/expenses/export/csv - export all expenses as CSV (Feature 6)
router.get("/expenses/export/csv", protect, exportExpensesCSV);

router.get("/expenses/:id", protect, getExpenseById);

// POST /api/expense - create
router.post("/expense", protect, expenseValidation, validateRequest, createExpense);

// PUT /api/expense/:id - update
router.put("/expense/:id", protect, updateExpense);

// DELETE /api/expense/:id - delete
router.delete("/expense/:id", protect, deleteExpense);

module.exports = router;
