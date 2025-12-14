// /controllers/authController.js
import User from "../models/User.js";
import Token from "../models/Token.js";
import { generateAccessToken, generateRefreshToken, rotateRefreshToken, revokeRefreshToken } from "../utils/tokenService.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === "true", // set true in production (requires HTTPS)
  sameSite: "lax",
  path: "/",
  // maxAge intentionally not set here — refresh token stored in DB controls expiry
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Missing fields" });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already in use" });

    const user = await User.create({ name, email, password, role });
    const accessToken = generateAccessToken(user);
    const { rawToken: refreshTokenRaw } = await generateRefreshToken({ userId: user._id, ip: req.ip });

    // Set refresh token in httpOnly cookie
    res.cookie("refreshToken", refreshTokenRaw, { ...COOKIE_OPTIONS, maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      accessToken,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Missing credentials" });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = generateAccessToken(user);
    const { rawToken: refreshTokenRaw } = await generateRefreshToken({ userId: user._id, ip: req.ip });

    res.cookie("refreshToken", refreshTokenRaw, { ...COOKIE_OPTIONS, maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      accessToken,
    });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token provided" });

    // Rotate: find the matching stored refresh token, revoke it, and issue a new one
    try {
      const { rawToken: newRaw, dbToken } = await rotateRefreshToken(token, null, req.ip);
      const user = await User.findById(dbToken.user);
      if (!user) return res.status(401).json({ message: "User not found" });

      const accessToken = generateAccessToken(user);
      // set new cookie with rotated refresh token
      res.cookie("refreshToken", newRaw, { ...COOKIE_OPTIONS, maxAge: 30 * 24 * 60 * 60 * 1000 });
      return res.json({ accessToken });
    } catch (err) {
      return res.status(401).json({ message: "Invalid refresh token, please login again" });
    }
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (token) {
      await revokeRefreshToken(token);
    }
    res.clearCookie("refreshToken", { path: "/" });
    res.json({ message: "Logged out" });
  } catch (err) {
    next(err);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = req.user; // from protect middleware
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    next(err);
  }
};
