const { body } = require("express-validator");
const DEFAULT_CATEGORIES = require("../utils/categories");

const expenseValidation = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("amount")
    .isFloat({ gt: 0 })
    .withMessage("Amount must be a positive number"),
  body("category")
    .isIn(DEFAULT_CATEGORIES)
    .withMessage("Invalid category"),
  body("date").optional().isISO8601().withMessage("Invalid date"),
  body("isRecurring").optional().isBoolean().withMessage("isRecurring must be true or false"),
  body("recurringFrequency").custom((value, { req }) => {
    if (req.body.isRecurring && !["weekly", "monthly", "yearly"].includes(value)) {
      throw new Error("recurringFrequency must be weekly, monthly, or yearly");
    }
    return true;
  }),
  body("recurringEndDate").optional({ nullable: true }).isISO8601().withMessage("Invalid recurring end date"),
];

module.exports = { expenseValidation };
