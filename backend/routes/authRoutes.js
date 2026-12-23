
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser
} = require("../controllers/authController");

const {
  getUsers,
  createOrganizer
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Public authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Logged-in user profile
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "Profile accessed successfully",
    user: req.user
  });
});

// Admin dashboard APIs
router.get(
  "/users",
  protect,
  authorizeRoles("admin"),
  getUsers
);

// Admin creates Organizer
router.post(
  "/organizers",
  protect,
  authorizeRoles("admin"),
  createOrganizer
);

// Admin test route
router.get(
  "/admin-test",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome Admin!"
    });
  }
);

module.exports = router;
