import mongoose from "mongoose";

const refreshTokenSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "UserModel",
    required: true,
  },
  token: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },

  isRevoked: {
    type: Boolean,
    default: false,
  },
  userAgent: {
    type: String,
    default: null,
  },

  ipAddress: {
    type: String,
    default: null,
  },
});

refreshTokenSchema.virtual("isExpired").get(() => {
  return Date.now() >= this.expiresAt;
});

export const RefreshToken = mongoose.model("RefreshToken", refreshTokenSchema);
