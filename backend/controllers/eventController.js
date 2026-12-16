
const Event = require("../models/Event");
const mongoose = require("mongoose");

// 1. CREATE EVENT
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      venue,
      date,
      registrationDeadline,
      maxCapacity
    } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      !venue ||
      !date ||
      !registrationDeadline ||
      maxCapacity === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required event details"
      });
    }

    const eventDate = new Date(date);
    const deadline = new Date(registrationDeadline);
    const capacity = Number(maxCapacity);

    if (
      isNaN(eventDate.getTime()) ||
      isNaN(deadline.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid event date or registration deadline"
      });
    }

    if (eventDate <= new Date()) {
      return res.status(400).json({
        message: "Event date must be in the future"
      });
    }

    if (deadline >= eventDate) {
      return res.status(400).json({
        message: "Registration deadline must be before event date"
      });
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
      return res.status(400).json({
        message: "Capacity must be a positive integer"
      });
    }

    const event = await Event.create({
      title,
      description,
      category,
      venue,
      date: eventDate,
      registrationDeadline: deadline,
      maxCapacity: capacity,
      createdBy: req.user._id
    });

    res.status(201).json({
      message: "Event created successfully",
      event
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create event",
      error: error.message
    });
  }
};


// 2. GET ALL EVENTS + SEARCH + FILTER
const getEvents = async (req, res) => {
  try {
    const { search, category, date, type, status } = req.query;

    let filter = {};

    if (search) {
      filter.title = {
        $regex: search,
        $options: "i"
      };
    }

    if (category) {
      filter.category = {
        $regex: category,
        $options: "i"
      };
    }

    if (date) {
      const selectedDate = new Date(date);

      if (isNaN(selectedDate.getTime())) {
        return res.status(400).json({
          message: "Invalid search date"
        });
      }

      const nextDate = new Date(selectedDate);
      nextDate.setDate(nextDate.getDate() + 1);

      filter.date = {
        $gte: selectedDate,
        $lt: nextDate
      };
    }

    if (type === "upcoming") {
      filter.date = {
        ...(filter.date || {}),
        $gte: new Date()
      };
    } else if (type === "past") {
      filter.date = {
        ...(filter.date || {}),
        $lt: new Date()
      };
    } else if (type && !["upcoming", "past"].includes(type)) {
      return res.status(400).json({
        message: "Invalid event type"
      });
    }

    if (status) {
      if (!["upcoming", "cancelled"].includes(status)) {
        return res.status(400).json({
          message: "Invalid event status"
        });
      }

      filter.status = status;
    } else {
      filter.status = { $ne: "cancelled" };
    }

    const events = await Event.find(filter)
      .populate("createdBy", "name email")
      .sort({ date: 1 });

    res.status(200).json({
      count: events.length,
      events
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch events",
      error: error.message
    });
  }
};


// 3. GET ORGANIZER'S OWN EVENTS / ADMIN ALL EVENTS
const getMyEvents = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "organizer") {
      filter.createdBy = req.user._id;
    }

    const events = await Event.find(filter)
      .populate("createdBy", "name email")
      .sort({ date: 1 });

    res.status(200).json({
      count: events.length,
      events
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch your events",
      error: error.message
    });
  }
};


// 4. GET SINGLE EVENT
const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid event ID"
      });
    }

    const event = await Event.findById(id)
      .populate("createdBy", "name email");

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    res.status(200).json({
      event
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch event",
      error: error.message
    });
  }
};


// 5. UPDATE EVENT
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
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

    if (
      req.user.role === "organizer" &&
      event.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You cannot update another organizer's event"
      });
    }

    if (event.status === "cancelled") {
      return res.status(400).json({
        message: "Cancelled events cannot be updated"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "venue",
      "date",
      "registrationDeadline",
      "maxCapacity"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.date !== undefined) {
      updates.date = new Date(updates.date);

      if (isNaN(updates.date.getTime())) {
        return res.status(400).json({
          message: "Invalid event date"
        });
      }
    }

    if (updates.registrationDeadline !== undefined) {
      updates.registrationDeadline = new Date(
        updates.registrationDeadline
      );

      if (isNaN(updates.registrationDeadline.getTime())) {
        return res.status(400).json({
          message: "Invalid registration deadline"
        });
      }
    }

    if (updates.maxCapacity !== undefined) {
      updates.maxCapacity = Number(updates.maxCapacity);

      if (
        !Number.isInteger(updates.maxCapacity) ||
        updates.maxCapacity < 1
      ) {
        return res.status(400).json({
          message: "Capacity must be a positive integer"
        });
      }
    }

    const finalDate = updates.date || event.date;
    const finalDeadline =
      updates.registrationDeadline || event.registrationDeadline;

    if (finalDate <= new Date()) {
      return res.status(400).json({
        message: "Event date must be in the future"
      });
    }

    if (finalDeadline >= finalDate) {
      return res.status(400).json({
        message: "Registration deadline must be before event date"
      });
    }

    Object.assign(event, updates);
    await event.save();

    res.status(200).json({
      message: "Event updated successfully",
      event
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update event",
      error: error.message
    });
  }
};


// 6. CANCEL EVENT
const cancelEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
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

    if (
      req.user.role === "organizer" &&
      event.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You cannot cancel another organizer's event"
      });
    }

    if (event.status === "cancelled") {
      return res.status(400).json({
        message: "Event is already cancelled"
      });
    }

    event.status = "cancelled";
    await event.save();

    res.status(200).json({
      message: "Event cancelled successfully",
      event
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to cancel event",
      error: error.message
    });
  }
};


// EXPORT CONTROLLERS
module.exports = {
  createEvent,
  getEvents,
  getMyEvents,
  getEventById,
  updateEvent,
  cancelEvent
};
