const mongoose = require("mongoose");
const DEFAULT_CATEGORIES = require("../utils/categories");

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Expense title is required"],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: DEFAULT_CATEGORIES,
      default: "Others",
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Card", "NetBanking", "Other"],
      default: "Cash",
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Recurring expense fields (Feature 4)
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringFrequency: {
      type: String,
      enum: ["weekly", "monthly", "yearly", null],
      default: null,
    },
    recurringEndDate: {
      type: Date,
      default: null,
    },
    // Next date on which a new occurrence should be auto-generated for this template
    nextRecurringDate: {
      type: Date,
      default: null,
    },
    // If this expense was auto-generated from a recurring template, points to it
    parentRecurringId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Expense",
      default: null,
    },
  },
  { timestamps: true }
);

// Index to speed up search/filter/sort queries (Module 6)
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });
expenseSchema.index({ isRecurring: 1, nextRecurringDate: 1 });

module.exports = mongoose.model("Expense", expenseSchema);
