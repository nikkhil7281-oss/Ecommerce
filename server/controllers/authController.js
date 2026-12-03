import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';

function formatUserResponse(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    defaultAddress: user.defaultAddress,
    createdAt: user.createdAt
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required.');
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      res.status(409);
      throw new Error('An account with this email already exists.');
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password
    });

    res.status(201).json({
      user: formatUserResponse(user),
      token: generateToken(user._id.toString())
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Email and password are required.');
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    res.json({
      user: formatUserResponse(user),
      token: generateToken(user._id.toString())
    });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req, res) {
  res.json({ user: formatUserResponse(req.user) });
}

export async function updateProfile(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }

    if (req.body.name !== undefined) {
      user.name = String(req.body.name).trim();
    }

    if (req.body.defaultAddress && typeof req.body.defaultAddress === 'object') {
      user.defaultAddress = {
        ...user.defaultAddress?.toObject?.(),
        ...req.body.defaultAddress
      };
    }

    if (req.body.newPassword) {
      if (!req.body.currentPassword || !(await user.comparePassword(req.body.currentPassword))) {
        res.status(400);
        throw new Error('Current password is incorrect.');
      }
      user.password = req.body.newPassword;
    }

    const updated = await user.save();
    res.json({
      user: formatUserResponse(updated),
      token: generateToken(updated._id.toString())
    });
  } catch (err) {
    next(err);
  }
}
