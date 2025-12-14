// /utils/tokenService.js
import jwt from "jsonwebtoken";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import Token from "../models/Token.js";

const signJwt = (payload, secret, expiresIn) => jwt.sign(payload, secret, { expiresIn });

export const generateAccessToken = (user) => {
  return signJwt({ id: user._id, role: user.role }, process.env.JWT_SECRET, process.env.JWT_EXPIRES_IN || "15m");
};

// returns raw refresh token (string) for client and stores hashed token in DB under `token` field
export const generateRefreshToken = async ({ userId, ip }) => {
  const rawToken = crypto.randomBytes(64).toString("hex");
  const tokenHash = await bcrypt.hash(rawToken, 10);
  const expires = new Date(Date.now() + parseDuration(process.env.REFRESH_TOKEN_EXPIRES_IN || "30d"));
  const dbToken = await Token.create({ token: tokenHash, user: userId, expires, createdByIp: ip });
  return { rawToken, dbToken };
};

export const rotateRefreshToken = async (oldRawToken, userId, ip) => {
  // If a userId is provided, try a targeted search first (faster).
  const query = userId ? { user: userId, revoked: null } : { revoked: null };
  const tokens = await Token.find(query).sort({ createdAt: -1 }).limit(200);

  for (const t of tokens) {
    const match = await bcrypt.compare(oldRawToken, t.token);
    if (match) {
      // revoke old
      t.revoked = new Date();
      t.revokedByIp = ip;
      // create new token for the same user
      const { rawToken: newRaw, dbToken } = await generateRefreshToken({ userId: t.user, ip });
      t.replacedByToken = dbToken._id;
      await t.save();
      return { rawToken: newRaw, dbToken };
    }
  }

  throw new Error("Invalid refresh token");
};

export const revokeRefreshToken = async (rawToken, ip) => {
  const tokens = await Token.find({ revoked: null }).limit(100);
  for (const t of tokens) {
    const match = await bcrypt.compare(rawToken, t.token);
    if (match) {
      t.revoked = new Date();
      t.revokedByIp = ip;
      await t.save();
      return true;
    }
  }
  return false;
};

// helper to parse simple durations like '30d', '15m'
function parseDuration(str) {
  if (!str) return 0;
  const num = parseInt(str.slice(0, -1), 10);
  const unit = str.slice(-1);
  if (unit === "d") return num * 24 * 60 * 60 * 1000;
  if (unit === "h") return num * 60 * 60 * 1000;
  if (unit === "m") return num * 60 * 1000;
  return parseInt(str, 10);
}
