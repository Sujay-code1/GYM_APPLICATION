import { createHmac, randomInt } from "node:crypto";
import nodemailer from "nodemailer";

type OtpChannel = "email" | "phone";

let mailTransport: ReturnType<typeof nodemailer.createTransport> | undefined;

export function generateOtp() {
	return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtp(code: string) {
	const secret = process.env.OTP_HASH_SECRET || process.env.JWT_SECRET;
	if (!secret) throw new Error("OTP_HASH_SECRET or JWT_SECRET must be configured");
	return createHmac("sha256", secret).update(code).digest("hex");
}

export async function deliverOtp(channel: OtpChannel, destination: string, code: string) {
	const message = `Your GymFlow verification code is ${code}. It expires in 10 minutes. Do not share this code.`;
	if (channel === "email") {
		const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_FROM } = process.env;
		const SMTP_PASSWORD = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;
		if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM) {
			throw new Error("Email OTP delivery is not configured (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM)");
		}
		mailTransport ||= nodemailer.createTransport({
			host: SMTP_HOST,
			port: Number(SMTP_PORT),
			secure: process.env.SMTP_SECURE === "true",
			auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
		});
		await mailTransport.sendMail({
			from: SMTP_FROM,
			to: destination,
			subject: "Your GymFlow security code",
			text: message,
		});
		return;
	}

	const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER } = process.env;
	if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_FROM_NUMBER) {
		throw new Error("SMS OTP delivery is not configured (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER)");
	}
	const credentials = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString("base64");
	const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`, {
		method: "POST",
		headers: {
			Authorization: `Basic ${credentials}`,
			"Content-Type": "application/x-www-form-urlencoded",
		},
		body: new URLSearchParams({ To: destination, From: TWILIO_FROM_NUMBER, Body: message }),
	});
	if (!response.ok) throw new Error(`SMS provider returned HTTP ${response.status}`);
}