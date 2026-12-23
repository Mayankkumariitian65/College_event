
const User = require("../models/User");

// Get all registered users
const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users
    });

  } catch (error) {
    console.error("Get Users Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch users"
    });
  }
};

// Create Organizer Account
const createOrganizer = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: "Please provide all required details"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const organizer = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "organizer"
    });

    return res.status(201).json({
      message: "Organizer created successfully",
      user: {
        id: organizer._id,
        name: organizer.name,
        email: organizer.email,
        role: organizer.role
      }
    });

  } catch (error) {
    console.error("Create Organizer Error:", error.message);

    return res.status(500).json({
      message: "Unable to create organizer account"
    });
  }
};

module.exports = {
  getUsers,
  createOrganizer
};
