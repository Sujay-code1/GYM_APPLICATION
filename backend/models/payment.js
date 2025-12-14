import mongoose from "mongoose";

const { Schema } = mongoose;

const PaymentSchema = new Schema(
	{
		member: { type: Schema.Types.ObjectId, ref: "Member", required: true },
		amount: { type: Number, required: true },
		currency: { type: String, default: "USD" },
		method: { type: String, enum: ["card", "cash", "bank_transfer", "other"], default: "card" },
		status: { type: String, enum: ["pending", "completed", "failed", "refunded"], default: "completed" },
		date: { type: Date, default: Date.now },
		notes: { type: String },
		// Optional: link to external receipt or gateway id
		reference: { type: String },
	},
	{ timestamps: true }
);

export default mongoose.model("Payment", PaymentSchema);

