import mongoose from "mongoose";

const { Schema } = mongoose;

const ScheduleSubSchema = new Schema(
	{
		day: { type: String }, // e.g., 'Monday'
		startTime: { type: String }, // e.g., '18:00'
		endTime: { type: String },
		// optional: date-specific occurrences could be added if needed
	},
	{ _id: false }
);

const ClassSchema = new Schema(
	{
		title: { type: String, required: true },
		description: { type: String },
		trainer: { type: Schema.Types.ObjectId, ref: "Trainer" },
		schedule: [ScheduleSubSchema],
		capacity: { type: Number, default: 20 },
		attendees: [{ type: Schema.Types.ObjectId, ref: "Member" }],
		price: { type: Number, default: 0 },
		location: { type: String },
	},
	{ timestamps: true }
);

export default mongoose.model("Class", ClassSchema);

