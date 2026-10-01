import assert from "node:assert/strict";
import { test } from "node:test";
import { generateOtp, hashOtp } from "../utils/otpService.ts";

test("generateOtp returns a zero-padded six-digit code", () => {
	for (let attempt = 0; attempt < 100; attempt += 1) {
		assert.match(generateOtp(), /^\d{6}$/);
	}
});

test("hashOtp is deterministic and keyed", () => {
	process.env.OTP_HASH_SECRET = "test-secret-one";
	const firstHash = hashOtp("012345");
	assert.equal(hashOtp("012345"), firstHash);
	assert.notEqual(firstHash, "012345");

	process.env.OTP_HASH_SECRET = "test-secret-two";
	assert.notEqual(hashOtp("012345"), firstHash);
});