import mongoose from 'mongoose';
import User from '../models/User.js';
import Token from '../models/Token.js';
import { generateRefreshToken, rotateRefreshToken, revokeRefreshToken } from '../utils/tokenService.js';

async function run() {
  try {
    const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gym-test-auth';
    await mongoose.connect(MONGO, { autoIndex: true });
    console.log('Connected to DB for tests');

    // create a temporary user
    const tmpEmail = `test-${Date.now()}@example.com`;
    const user = await User.create({ name: 'Auth Test', email: tmpEmail, password: 'Password123!' });
    console.log('Created user', user._id.toString());

    // generate refresh token
    const { rawToken: raw1, dbToken: db1 } = await generateRefreshToken({ userId: user._id, ip: '127.0.0.1' });
    console.log('Generated refresh token 1, db id:', db1._id.toString());

    // rotate the token (should revoke old and produce new)
    const { rawToken: raw2, dbToken: db2 } = await rotateRefreshToken(raw1, user._id, '127.0.0.1');
    console.log('Rotated token, new db id:', db2._id.toString());

    // verify old token is revoked in DB
    const old = await Token.findById(db1._id);
    if (!old || !old.revoked) {
      throw new Error('Old token was not revoked after rotation');
    }
    console.log('Old token revoked OK');

    // revoke the new token
    const revoked = await revokeRefreshToken(raw2, '127.0.0.1');
    if (!revoked) throw new Error('Failed to revoke new token');
    const newt = await Token.findById(db2._id);
    if (!newt.revoked) throw new Error('New token not marked revoked');
    console.log('New token revoked OK');

    // cleanup
    await Token.deleteMany({ user: user._id });
    await User.findByIdAndDelete(user._id);
    await mongoose.disconnect();
    console.log('Auth token flow test passed');
    process.exit(0);
  } catch (err) {
    console.error('Auth token flow test failed:', err);
    try { await mongoose.disconnect(); } catch (e) {}
    process.exit(2);
  }
}

run();
