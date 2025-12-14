import mongoose from "mongoose";

const { Schema } = mongoose;

const TrainerSchema = new Schema(
	{
		user: { type: Schema.Types.ObjectId, ref: "User", required: true },
		bio: { type: String },
		specialties: [{ type: String }],
		qualifications: [{ type: String }],
		hourlyRate: { type: Number },
		classes: [{ type: Schema.Types.ObjectId, ref: "Class" }],
		active: { type: Boolean, default: true },
	},
	{ timestamps: true }
);

export default mongoose.model("Trainer", TrainerSchema);

