// /config/db.js
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";

const configDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(configDirectory, "../.env") });

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
});

export async function connectDB() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required. Configure it in backend/.env to connect to PostgreSQL.");
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      email_verified_at TIMESTAMPTZ,
      phone_verified_at TIMESTAMPTZ,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'trainer', 'member')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified_at TIMESTAMPTZ;
    CREATE UNIQUE INDEX IF NOT EXISTS users_phone_unique_idx ON users(phone) WHERE phone IS NOT NULL;
    CREATE TABLE IF NOT EXISTS organizations (
      id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, created_by BIGINT NOT NULL REFERENCES users(id),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS organization_members (
      organization_id BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'staff')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (organization_id, user_id)
    );
    CREATE INDEX IF NOT EXISTS organization_members_user_idx ON organization_members(user_id);
    CREATE TABLE IF NOT EXISTS gyms (
      id BIGSERIAL PRIMARY KEY, organization_id BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
      name TEXT NOT NULL, address TEXT NOT NULL, city TEXT NOT NULL, region TEXT,
      postal_code TEXT, country TEXT NOT NULL, contact_phone TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS gyms_organization_idx ON gyms(organization_id);
    CREATE TABLE IF NOT EXISTS auth_otps (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      purpose TEXT NOT NULL CHECK (purpose IN ('verify_account', 'reset_password')),
      channel TEXT NOT NULL CHECK (channel IN ('email', 'phone')),
      code_hash TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      consumed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS auth_otps_active_idx ON auth_otps(user_id, purpose, channel, created_at DESC)
      WHERE consumed_at IS NULL;
    CREATE TABLE IF NOT EXISTS members (
      id BIGSERIAL PRIMARY KEY, full_name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL, address TEXT,
      membership_plan TEXT NOT NULL CHECK (membership_plan IN ('Monthly', 'Quarterly', 'Half-Yearly', 'Annually')),
      join_date DATE NOT NULL DEFAULT CURRENT_DATE, expiry_date DATE,
      status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Expired')),
      notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS trainers (
      id BIGSERIAL PRIMARY KEY, user_id BIGINT REFERENCES users(id) ON DELETE SET NULL, bio TEXT,
      specialties TEXT[] NOT NULL DEFAULT '{}', qualifications TEXT[] NOT NULL DEFAULT '{}',
      hourly_rate NUMERIC(10, 2), classes BIGINT[] NOT NULL DEFAULT '{}', active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS gym_classes (
      id BIGSERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT,
      trainer_id BIGINT REFERENCES trainers(id) ON DELETE SET NULL,
      schedule JSONB NOT NULL DEFAULT '[]'::jsonb, capacity INTEGER NOT NULL DEFAULT 20,
      attendees BIGINT[] NOT NULL DEFAULT '{}', price NUMERIC(10, 2) NOT NULL DEFAULT 0, location TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS payments (
      id BIGSERIAL PRIMARY KEY, member_id BIGINT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      amount NUMERIC(10, 2) NOT NULL, currency TEXT NOT NULL DEFAULT 'USD',
      method TEXT NOT NULL DEFAULT 'card' CHECK (method IN ('card', 'cash', 'bank_transfer', 'other')),
      status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
      date TIMESTAMPTZ NOT NULL DEFAULT NOW(), notes TEXT, reference TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id BIGSERIAL PRIMARY KEY, token_hash TEXT NOT NULL,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires TIMESTAMPTZ,
      created_by_ip TEXT, revoked TIMESTAMPTZ, revoked_by_ip TEXT, replaced_by_token TEXT, reason_revoked TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS refresh_tokens_user_active_idx
      ON refresh_tokens(user_id, created_at DESC) WHERE revoked IS NULL;
  `);
}

export async function closeDB() {
  await pool.end();
}
