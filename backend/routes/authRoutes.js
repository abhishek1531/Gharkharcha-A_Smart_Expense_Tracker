const express = require("express");
const { registerUser, loginUser, getProfile, updateProfile, changePassword } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { registerValidation, loginValidation, changePasswordValidation } = require("../validators/authValidator");
const validateRequest = require("../validators/validateRequest");

const router = express.Router();

router.post("/register", registerValidation, validateRequest, registerUser);
router.post("/login", loginValidation, validateRequest, loginUser);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePasswordValidation, validateRequest, changePassword);

module.exports = router;
