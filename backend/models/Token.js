import mongoose from "mongoose";

const { Schema } = mongoose;

const TokenSchema = new Schema(
  {
    token: { type: String, required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    expires: { type: Date },
    createdByIp: { type: String },
    revoked: { type: Date },
    revokedByIp: { type: String },
    replacedByToken: { type: String },
    reasonRevoked: { type: String },
  },
  { timestamps: true }
);

TokenSchema.virtual("isActive").get(function () {
  return !this.revoked && (!this.expires || this.expires > Date.now());
});

export default mongoose.model("Token", TokenSchema);
