
const express = require("express");
const router = express.Router();

const {
  getMyRegistrations,
  cancelRegistration
} = require("../controllers/registrationController");

const { protect } = require("../middleware/authMiddleware");

// Student: View own registrations
router.get("/my", protect, getMyRegistrations);

// Student: Cancel own registration
router.delete("/:id", protect, cancelRegistration);

module.exports = router;
