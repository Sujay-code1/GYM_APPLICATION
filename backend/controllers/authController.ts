// /controllers/authController.js
import bcrypt from "bcryptjs";
import {
  checkAndConsumeOtpPair,
  createUser,
  deleteUnverifiedUser,
  findUserByEmail,
  findUserById,
  findUserByPhone,
  getGymSetupForUser,
  saveOtp,
  updateUserPassword,
} from "../models/repository.js";
import { generateAccessToken, generateRefreshToken, rotateRefreshToken, revokeRefreshToken } from "../utils/tokenService.js";
import { deliverOtp, generateOtp, hashOtp } from "../utils/otpService.js";

type OtpPurpose = "verify_account" | "reset_password";

const otpExpiry = () => new Date(Date.now() + 10 * 60 * 1000);

function isStrongPassword(password: unknown): password is string {
  return typeof password === "string" && Buffer.byteLength(password, "utf8") <= 72 &&
    password.length >= 12 && /[a-z]/i.test(password) && /\d/.test(password);
}

async function issueOtp(user: any, purpose: OtpPurpose, channel: "email" | "phone") {
  const code = generateOtp();
  await saveOtp({ userId: user.id, purpose, channel, codeHash: hashOtp(code), expiresAt: otpExpiry() });
  await deliverOtp(channel, channel === "email" ? user.email : user.phone, code);
}

async function issueBothOtps(user: any, purpose: OtpPurpose) {
  await Promise.all([
    issueOtp(user, purpose, "email"),
    issueOtp(user, purpose, "phone"),
  ]);
}

function publicUser(user: any) {
  return { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}

async function establishSession(user: any, req: any, res: any) {
  const accessToken = generateAccessToken(user);
  const { rawToken: refreshTokenRaw } = await generateRefreshToken({ userId: user.id, ip: req.ip });
  const setup = await getGymSetupForUser(user.id);
  res.cookie("refreshToken", refreshTokenRaw, { ...COOKIE_OPTIONS, maxAge: 30 * 24 * 60 * 60 * 1000 });
  return { user: { ...publicUser(user), ...setup }, accessToken, ...setup };
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === "true", // set true in production (requires HTTPS)
  sameSite: "lax",
  path: "/",
  // maxAge intentionally not set here — refresh token stored in DB controls expiry
};

export const register = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedPhone = typeof phone === "string" ? phone.trim() : "";
    if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(normalizedEmail) || !/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      return res.status(400).json({ message: "Enter a name, valid email, and mobile number in international format (for example, +14155552671)." });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: "Password must be at least 12 characters and include a number. Maximum length is 72 bytes." });
    }

    const existingEmail = await findUserByEmail(normalizedEmail);
    const existingPhone = await findUserByPhone(normalizedPhone);
    if (existingEmail || existingPhone) return res.status(409).json({ message: "Unable to register with those details." });

    const user = await createUser({ name: name.trim(), email: normalizedEmail, phone: normalizedPhone, password, role: "admin" });
    try {
      await issueBothOtps(user, "verify_account");
    } catch (error) {
      await deleteUnverifiedUser(user.id);
      throw error;
    }
    res.status(201).json({ message: "Verification codes sent to your email and mobile number.", email: user.email, phone: user.phone });
  } catch (err) {
    next(err);
  }
};

export const verifyAccount = async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const emailOtp = typeof req.body.emailOtp === "string" ? req.body.emailOtp : "";
    const phoneOtp = typeof req.body.phoneOtp === "string" ? req.body.phoneOtp : "";
    if (!email || !/^\d{6}$/.test(emailOtp) || !/^\d{6}$/.test(phoneOtp)) {
      return res.status(400).json({ message: "Enter the six-digit email and mobile verification codes." });
    }
    const user = await findUserByEmail(email);
    if (!user || user.emailVerifiedAt || user.phoneVerifiedAt) {
      return res.status(400).json({ message: "The verification codes are invalid or expired." });
    }
    const verified = await checkAndConsumeOtpPair({
      userId: user.id,
      purpose: "verify_account",
      emailCodeHash: hashOtp(emailOtp),
      phoneCodeHash: hashOtp(phoneOtp),
    });
    if (!verified) return res.status(400).json({ message: "The verification codes are invalid or expired." });
    const verifiedUser = await findUserByEmail(email);
    res.json(await establishSession(verifiedUser, req, res));
  } catch (err) {
    next(err);
  }
};

export const resendVerification = async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const user = email ? await findUserByEmail(email) : null;
    if (user && (!user.emailVerifiedAt || !user.phoneVerifiedAt)) await issueBothOtps(user, "verify_account");
    res.json({ message: "If the account needs verification, new codes have been sent." });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Missing credentials" });

    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });
    if (!user.emailVerifiedAt || !user.phoneVerifiedAt) {
      return res.status(403).json({
        code: "CONTACT_VERIFICATION_REQUIRED",
        message: "Verify your email address and mobile number before signing in.",
      });
    }

    res.json(await establishSession(user, req, res));
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const user = email ? await findUserByEmail(email) : null;
    if (user?.phone && user.emailVerifiedAt && user.phoneVerifiedAt) {
      try {
        await issueBothOtps(user, "reset_password");
      } catch (error) {
        console.error("Password reset OTP delivery failed:", error);
      }
    }
    res.json({ message: "If a verified account matches that email, password reset codes have been sent." });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const { emailOtp, phoneOtp, password } = req.body;
    if (!email || !/^\d{6}$/.test(emailOtp || "") || !/^\d{6}$/.test(phoneOtp || "")) {
      return res.status(400).json({ message: "Enter your email and both six-digit verification codes." });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: "Password must be at least 12 characters and include a number. Maximum length is 72 bytes." });
    }
    const user = await findUserByEmail(email);
    if (!user?.phone || !user.emailVerifiedAt || !user.phoneVerifiedAt) {
      return res.status(400).json({ message: "The verification codes are invalid or expired." });
    }
    const verified = await checkAndConsumeOtpPair({
      userId: user.id,
      purpose: "reset_password",
      emailCodeHash: hashOtp(emailOtp),
      phoneCodeHash: hashOtp(phoneOtp),
    });
    if (!verified) return res.status(400).json({ message: "The verification codes are invalid or expired." });
    await updateUserPassword(user.id, password);
    res.json({ message: "Password updated. You can now sign in with your new password." });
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
      const user = await findUserById(dbToken.user);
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
      await revokeRefreshToken(token, req.ip);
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
    const setup = await getGymSetupForUser(user.id);
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role, ...setup });
  } catch (err) {
    next(err);
  }
};
