
const express = require("express");
const router = express.Router();

const {
  createEvent,
  getEvents,
  getMyEvents,
  getEventById,
  updateEvent,
  cancelEvent
} = require("../controllers/eventController");

const {
  registerForEvent,
  getEventRegistrations
} = require("../controllers/registrationController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Public: View events
router.get("/", getEvents);

// Organizer/Admin: View own events or all events
router.get(
  "/my",
  protect,
  authorizeRoles("organizer", "admin"),
  getMyEvents
);

// Student: Register for event
router.post(
  "/:id/register",
  protect,
  authorizeRoles("student"),
  registerForEvent
);

// Organizer/Admin: View event registrations
router.get(
  "/:id/registrations",
  protect,
  authorizeRoles("organizer", "admin"),
  getEventRegistrations
);

// Organizer/Admin: Create event
router.post(
  "/",
  protect,
  authorizeRoles("organizer", "admin"),
  createEvent
);

// Public: View single event
router.get("/:id", getEventById);

// Organizer/Admin: Update event
router.put(
  "/:id",
  protect,
  authorizeRoles("organizer", "admin"),
  updateEvent
);

// Organizer/Admin: Cancel event
router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("organizer", "admin"),
  cancelEvent
);

module.exports = router;
