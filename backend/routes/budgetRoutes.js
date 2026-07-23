const express = require("express");
const { getBudget, updateBudget } = require("../controllers/budgetController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/budget", protect, getBudget);
router.put("/budget", protect, updateBudget);

module.exports = router;
