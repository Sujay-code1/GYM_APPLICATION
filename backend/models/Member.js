import mongoose from "mongoose";

const { Schema } = mongoose;

const MemberSchema = new Schema(
	{
		fullName: { type: String, required: true },
		email: { type: String, required: true, unique: true },
		phone: { type: String, required: true },
		address: { type: String },
		membershipPlan: { 
			type: String, 
			enum: ["Monthly", "Quarterly", "Half-Yearly", "Annually"], 
			required: true 
		},
		joinDate: { type: Date, default: Date.now },
		expiryDate: { type: Date },
		status: { type: String, enum: ["Active", "Inactive", "Expired"], default: "Active" },
		notes: { type: String },
	},
	{ timestamps: true }
);

export default mongoose.model("Member", MemberSchema);

