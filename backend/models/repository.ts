import bcrypt from "bcryptjs";
import { timingSafeEqual } from "node:crypto";
import { pool } from "../config/db.js";

const fields = {
	members: {
		fullName: "full_name", email: "email", phone: "phone", address: "address",
		membershipPlan: "membership_plan", joinDate: "join_date", expiryDate: "expiry_date",
		status: "status", notes: "notes",
	},
	trainers: {
		user: "user_id", bio: "bio", specialties: "specialties", qualifications: "qualifications",
		hourlyRate: "hourly_rate", classes: "classes", active: "active",
	},
	classes: {
		title: "title", description: "description", trainer: "trainer_id", schedule: "schedule",
		capacity: "capacity", attendees: "attendees", price: "price", location: "location",
	},
	payments: {
		member: "member_id", amount: "amount", currency: "currency", method: "method",
		status: "status", date: "date", notes: "notes", reference: "reference",
	},
} as const;

export type Entity = keyof typeof fields;

const tables: Record<Entity, string> = {
	members: "members",
	trainers: "trainers",
	classes: "gym_classes",
	payments: "payments",
};

function formatRow(row: Record<string, any> | undefined) {
	if (!row) return null;
	return Object.fromEntries(Object.entries(row).map(([key, value]) => {
		const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
		if (camelKey === "id" || ["user", "member", "trainer", "trainerId"].includes(camelKey)) {
			return [camelKey, value == null ? value : String(value)];
		}
		return [camelKey, value];
	}));
}

function prepareValue(field: string, value: unknown) {
	return field === "schedule" && value !== null ? JSON.stringify(value) : value;
}

export async function createRecord(entity: Entity, input: Record<string, any>) {
	const mapping = fields[entity] as Record<string, string>;
	const entries = Object.entries(input).filter(([key, value]) => mapping[key] && value !== undefined);
	const table = tables[entity];
	const columns = entries.map(([key]) => mapping[key]);
	const values = entries.map(([key, value]) => prepareValue(mapping[key], value));
	const placeholders = values.map((_, index) => `$${index + 1}`);
	const result = await pool.query(
		`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders.join(", ")}) RETURNING *`,
		values,
	);
	return formatRow(result.rows[0]);
}

export async function listRecords(entity: Entity) {
	const result = await pool.query(`SELECT * FROM ${tables[entity]} ORDER BY created_at DESC`);
	return result.rows.map(formatRow);
}

export async function getRecord(entity: Entity, id: string) {
	const result = await pool.query(`SELECT * FROM ${tables[entity]} WHERE id = $1`, [id]);
	return formatRow(result.rows[0]);
}

export async function updateRecord(entity: Entity, id: string, input: Record<string, any>) {
	const mapping = fields[entity] as Record<string, string>;
	const entries = Object.entries(input).filter(([key, value]) => mapping[key] && value !== undefined);
	if (!entries.length) return getRecord(entity, id);
	const assignments = entries.map(([key], index) => `${mapping[key]} = $${index + 1}`);
	const values = entries.map(([key, value]) => prepareValue(mapping[key], value));
	values.push(id);
	const result = await pool.query(
		`UPDATE ${tables[entity]} SET ${assignments.join(", ")}, updated_at = NOW() WHERE id = $${values.length} RETURNING *`,
		values,
	);
	return formatRow(result.rows[0]);
}

export async function deleteRecord(entity: Entity, id: string) {
	const result = await pool.query(`DELETE FROM ${tables[entity]} WHERE id = $1 RETURNING id`, [id]);
	return result.rowCount > 0;
}

export async function findUserByEmail(email: string) {
	const result = await pool.query(
		`SELECT id::text AS id, name, email, phone, password_hash AS password, role,
			email_verified_at, phone_verified_at FROM users WHERE email = $1`,
		[email.toLowerCase()],
	);
	return formatRow(result.rows[0]);
}

export async function findUserById(id: string) {
	const result = await pool.query(
		"SELECT id::text AS id, name, email, role FROM users WHERE id = $1",
		[id],
	);
	return formatRow(result.rows[0]);
}

export async function getGymSetupForUser(userId: string) {
	const result = await pool.query(
		`SELECT o.id::text AS organization_id, o.name AS organization_name,
			g.id::text AS gym_id, g.name AS gym_name
		 FROM organization_members om
		 JOIN organizations o ON o.id = om.organization_id
		 LEFT JOIN gyms g ON g.organization_id = o.id
		 WHERE om.user_id = $1 AND om.role = 'owner'
		 ORDER BY o.created_at ASC, g.created_at ASC LIMIT 1`,
		[userId],
	);
	const row = result.rows[0];
	return row ? {
		setupComplete: Boolean(row.gym_id),
		organizationId: row.organization_id,
		organizationName: row.organization_name,
		gymId: row.gym_id,
		gymName: row.gym_name,
	} : { setupComplete: false, organizationId: null, organizationName: null, gymId: null, gymName: null };
}

export async function createOrganizationWithGym(ownerUserId: string, input: {
	organizationName: string; gymName: string; address: string; city: string;
	region?: string; postalCode?: string; country: string; contactPhone?: string;
}) {
	const client = await pool.connect();
	try {
		await client.query("BEGIN");
		await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`gym-setup:${ownerUserId}`]);
		const existing = await client.query(
			"SELECT 1 FROM organization_members WHERE user_id = $1 AND role = 'owner' LIMIT 1",
			[ownerUserId],
		);
		if (existing.rowCount) {
			const error = new Error("Gym setup has already been completed") as Error & { status?: number };
			error.status = 409;
			throw error;
		}
		const organization = await client.query(
			"INSERT INTO organizations (name, created_by) VALUES ($1, $2) RETURNING id::text AS id, name",
			[input.organizationName, ownerUserId],
		);
		const organizationId = organization.rows[0].id;
		await client.query(
			"INSERT INTO organization_members (organization_id, user_id, role) VALUES ($1, $2, 'owner')",
			[organizationId, ownerUserId],
		);
		const gym = await client.query(
			`INSERT INTO gyms (organization_id, name, address, city, region, postal_code, country, contact_phone)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
			 RETURNING id::text AS id, name, address, city, region, postal_code AS "postalCode", country, contact_phone AS "contactPhone"`,
			[organizationId, input.gymName, input.address, input.city, input.region || null,
				input.postalCode || null, input.country, input.contactPhone || null],
		);
		await client.query("COMMIT");
		return { organization: organization.rows[0], gym: gym.rows[0] };
	} catch (error) {
		await client.query("ROLLBACK");
		throw error;
	} finally {
		client.release();
	}
}

export async function createUser({ name, email, phone, password, role = "member" }: Record<string, any>) {
	const passwordHash = await bcrypt.hash(password, 10);
	const result = await pool.query(
		`INSERT INTO users (name, email, phone, password_hash, role)
		 VALUES ($1, $2, $3, $4, $5)
		 RETURNING id::text AS id, name, email, phone, role, email_verified_at, phone_verified_at`,
		[name.trim(), email.toLowerCase(), phone, passwordHash, role],
	);
	return formatRow(result.rows[0]);
}

export async function findUserByPhone(phone: string) {
	const result = await pool.query("SELECT id::text AS id FROM users WHERE phone = $1", [phone]);
	return result.rows[0] || null;
}

export async function deleteUnverifiedUser(userId: string) {
	await pool.query(
		"DELETE FROM users WHERE id = $1 AND email_verified_at IS NULL AND phone_verified_at IS NULL",
		[userId],
	);
}

export async function setUserContactVerified(userId: string, channel: "email" | "phone") {
	const column = channel === "email" ? "email_verified_at" : "phone_verified_at";
	await pool.query(`UPDATE users SET ${column} = NOW(), updated_at = NOW() WHERE id = $1`, [userId]);
}

export async function saveOtp({ userId, purpose, channel, codeHash, expiresAt }: {
	userId: string; purpose: "verify_account" | "reset_password"; channel: "email" | "phone";
	codeHash: string; expiresAt: Date;
}) {
	const client = await pool.connect();
	try {
		await client.query("BEGIN");
		await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`${userId}:${purpose}:${channel}`]);
		const recent = await client.query(
			`SELECT created_at FROM auth_otps WHERE user_id = $1 AND purpose = $2 AND channel = $3
			 AND created_at > NOW() - INTERVAL '60 seconds' ORDER BY created_at DESC LIMIT 1`,
			[userId, purpose, channel],
		);
		if (recent.rowCount) {
			const error = new Error("Please wait before requesting another code") as Error & { status?: number };
			error.status = 429;
			throw error;
		}
		await client.query("DELETE FROM auth_otps WHERE created_at < NOW() - INTERVAL '1 day'");
		await client.query(
			`UPDATE auth_otps SET consumed_at = NOW() WHERE user_id = $1 AND purpose = $2
			 AND channel = $3 AND consumed_at IS NULL`,
			[userId, purpose, channel],
		);
		await client.query(
			`INSERT INTO auth_otps (user_id, purpose, channel, code_hash, expires_at)
			 VALUES ($1, $2, $3, $4, $5)`,
			[userId, purpose, channel, codeHash, expiresAt],
		);
		await client.query("COMMIT");
	} catch (error) {
		await client.query("ROLLBACK");
		throw error;
	} finally {
		client.release();
	}
}

export async function checkAndConsumeOtpPair({ userId, purpose, emailCodeHash, phoneCodeHash }: {
	userId: string; purpose: "verify_account" | "reset_password"; emailCodeHash: string; phoneCodeHash: string;
}) {
	const client = await pool.connect();
	try {
		await client.query("BEGIN");
		const result = await client.query(
			`SELECT id, channel, code_hash FROM auth_otps
			 WHERE user_id = $1 AND purpose = $2 AND consumed_at IS NULL
			 AND expires_at > NOW() AND attempts < 5
			 ORDER BY created_at DESC FOR UPDATE`,
			[userId, purpose],
		);
		const challenges = new Map(result.rows.map((row) => [row.channel, row]));
		const emailChallenge = challenges.get("email");
		const phoneChallenge = challenges.get("phone");
		if (!emailChallenge || !phoneChallenge) {
			await client.query("COMMIT");
			return false;
		}
		const matches = (stored: string, provided: string) => {
			const storedBuffer = Buffer.from(stored, "hex");
			const providedBuffer = Buffer.from(provided, "hex");
			return storedBuffer.length === providedBuffer.length && timingSafeEqual(storedBuffer, providedBuffer);
		};
		const emailValid = matches(emailChallenge.code_hash, emailCodeHash);
		const phoneValid = matches(phoneChallenge.code_hash, phoneCodeHash);
		if (!emailValid || !phoneValid) {
			await client.query(
				`UPDATE auth_otps SET attempts = attempts + 1,
				 consumed_at = CASE WHEN attempts + 1 >= 5 THEN NOW() ELSE consumed_at END
				 WHERE id = ANY($1::bigint[])`,
				[[...(!emailValid ? [emailChallenge.id] : []), ...(!phoneValid ? [phoneChallenge.id] : [])]],
			);
			await client.query("COMMIT");
			return false;
		}
		await client.query("UPDATE auth_otps SET consumed_at = NOW() WHERE id = ANY($1::bigint[])", [
			[emailChallenge.id, phoneChallenge.id],
		]);
		if (purpose === "verify_account") {
			await client.query(
				"UPDATE users SET email_verified_at = NOW(), phone_verified_at = NOW(), updated_at = NOW() WHERE id = $1",
				[userId],
			);
		}
		await client.query("COMMIT");
		return true;
	} catch (error) {
		await client.query("ROLLBACK");
		throw error;
	} finally {
		client.release();
	}
}

export async function updateUserPassword(userId: string, password: string) {
	const passwordHash = await bcrypt.hash(password, 12);
	const client = await pool.connect();
	try {
		await client.query("BEGIN");
		await client.query("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [passwordHash, userId]);
		await client.query("UPDATE refresh_tokens SET revoked = NOW() WHERE user_id = $1 AND revoked IS NULL", [userId]);
		await client.query("UPDATE auth_otps SET consumed_at = NOW() WHERE user_id = $1 AND purpose = 'reset_password' AND consumed_at IS NULL", [userId]);
		await client.query("COMMIT");
	} catch (error) {
		await client.query("ROLLBACK");
		throw error;
	} finally {
		client.release();
	}
}

export async function createRefreshToken({ token, userId, expires, createdByIp }: Record<string, any>) {
	const result = await pool.query(
		`INSERT INTO refresh_tokens (token_hash, user_id, expires, created_by_ip)
		 VALUES ($1, $2, $3, $4)
		 RETURNING id::text AS id, token_hash AS token, user_id::text AS user, expires, created_by_ip AS "createdByIp", revoked`,
		[token, userId, expires, createdByIp],
	);
	return result.rows[0];
}

export async function listActiveRefreshTokens(userId?: string) {
	const result = userId
		? await pool.query("SELECT id::text AS id, token_hash AS token, user_id::text AS user FROM refresh_tokens WHERE user_id = $1 AND revoked IS NULL ORDER BY created_at DESC LIMIT 200", [userId])
		: await pool.query("SELECT id::text AS id, token_hash AS token, user_id::text AS user FROM refresh_tokens WHERE revoked IS NULL ORDER BY created_at DESC LIMIT 100");
	return result.rows;
}

export async function updateRefreshToken(id: string, values: Record<string, unknown>) {
	await pool.query(
		`UPDATE refresh_tokens SET revoked = $1, revoked_by_ip = $2, replaced_by_token = $3 WHERE id = $4`,
		[values.revoked, values.revokedByIp, values.replacedByToken, id],
	);
}