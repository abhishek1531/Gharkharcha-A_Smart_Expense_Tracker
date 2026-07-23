const express = require("express");
const DEFAULT_CATEGORIES = require("../utils/categories");

const router = express.Router();

// @desc  Get default categories (Module 3)
// @route GET /api/categories
router.get("/categories", (req, res) => {
  res.status(200).json(DEFAULT_CATEGORIES);
});

module.exports = router;
