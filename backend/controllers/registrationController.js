
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Registration = require("../models/Registration");

// 1. REGISTER FOR AN EVENT
const registerForEvent = async (req, res) => {
  try {
    const eventId = req.params.id;
    const studentId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({
        message: "Invalid event ID"
      });
    }

    const event = await Event.findById(eventId);

    if (!event || event.status === "cancelled") {
      return res.status(404).json({
        message: "Event not available"
      });
    }

    if (event.date <= new Date()) {
      return res.status(400).json({
        message: "Event has already started or ended"
      });
    }

    if (event.registrationDeadline <= new Date()) {
      return res.status(400).json({
        message: "Registration deadline has passed"
      });
    }

    // Check existing registration
    const existing = await Registration.findOne({
      student: studentId,
      event: eventId,
      status: "registered"
    });

    if (existing) {
      return res.status(409).json({
        message: "Already registered for this event"
      });
    }

    // Check event capacity
    const registeredCount = await Registration.countDocuments({
      event: eventId,
      status: "registered"
    });

    if (registeredCount >= event.maxCapacity) {
      return res.status(400).json({
        message: "Event is full"
      });
    }

    const registration = await Registration.create({
      student: studentId,
      event: eventId
    });

    res.status(201).json({
      message: "Event registration successful",
      registration
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Already registered for this event"
      });
    }

    res.status(500).json({
      message: "Registration failed",
      error: error.message
    });
  }
};


// 2. GET LOGGED-IN STUDENT'S REGISTRATIONS
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({
      student: req.user._id
    })
      .populate("event")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: registrations.length,
      registrations
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// 3. GET REGISTRATIONS FOR ORGANIZER'S EVENT
const getEventRegistrations = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid event ID"
      });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    // Organizer can access only own event
    if (
      req.user.role !== "admin" &&
      event.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You are not authorized to view these registrations"
      });
    }

    const registrations = await Registration.find({
      event: event._id,
      status: "registered"
    })
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    const totalRegistrations = registrations.length;

    const availableSeats = Math.max(
      0,
      event.maxCapacity - totalRegistrations
    );

    res.status(200).json({
      event: {
        _id: event._id,
        title: event.title,
        venue: event.venue,
        date: event.date,
        maxCapacity: event.maxCapacity,
        status: event.status
      },
      totalRegistrations,
      availableSeats,
      registrations
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch event registrations",
      error: error.message
    });
  }
};


// 4. CANCEL OWN REGISTRATION
const cancelRegistration = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid registration ID"
      });
    }

    const registration = await Registration.findById(
      req.params.id
    );

    if (!registration) {
      return res.status(404).json({
        message: "Registration not found"
      });
    }

    // Student can cancel only own registration
    if (
      registration.student.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You cannot cancel another student's registration"
      });
    }

    if (registration.status === "cancelled") {
      return res.status(400).json({
        message: "Registration already cancelled"
      });
    }

    const event = await Event.findById(registration.event);

    if (!event || event.date <= new Date()) {
      return res.status(400).json({
        message: "Registration cancellation is not allowed"
      });
    }

    registration.status = "cancelled";

    await registration.save();

    res.status(200).json({
      message: "Registration cancelled successfully",
      registration
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// EXPORT CONTROLLERS
module.exports = {
  registerForEvent,
  getMyRegistrations,
  getEventRegistrations,
  cancelRegistration
};
