const bcyrpt = require("bcrypt");
const { User } = require("../models");
const generateToken = require("../utils/generateToken");

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "all fields are required",
      });
    }

    const existUser = await User.findOne({
      where: { email: email },
    });

    if (existUser) {
      return res.status(400).json({
        message: "User already exist",
      });
    }

    const hashPassword = await bcyrpt.hash(password, 10);

    const user = await User.create({
      name: name,
      email: email,
      password: hashPassword,
    });

    if (!user) {
      return res.status(400).json({
        message: "user does not craeted",
      });
    }

    return res.status(200).json({
      message: "user craeted succesfully",
      data: { id: user.id, name: user.name, email: user.email },
      token: generateToken(user.id, user.email),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "all fields are required",
      });
    }

    const user = await User.scope("withPassword").findOne({
      where: { email: email },
    });

    if (!user) {
      return res.status(400).json({
        message: "user does not exist",
      });
    }

    const comparePassword = await bcyrpt.compare(password, user.password);

    if (!comparePassword) {
      return res.status(400).json({
        message: "Incorrect password",
      });
    }

    return res.status(200).json({
      message: "user Login successfully",
      token: generateToken(user.id, user.email),
      data: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      message: "User fetched successfully",
      data: { id: req.user.id, name: req.user.name, email: req.user.email },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (email && email !== req.user.email) {
      const existing = await User.findOne({ where: { email } });
      if (existing) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    await req.user.update({
      ...(name && { name }),
      ...(email && { email }),
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      data: { id: req.user.id, name: req.user.name, email: req.user.email },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = { signup, login, getMe, updateProfile };
