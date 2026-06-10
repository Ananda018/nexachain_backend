import mongoose, { Schema } from "mongoose";

const roiHistorySchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    investment: {
      type: Schema.Types.ObjectId,
      ref: "Investment",
      required: true,
      index: true,
    },
    roiAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    roiDate: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["Credited", "Skipped", "Failed"],
      default: "Credited",
      index: true,
    },
  },
  { timestamps: true }
);

roiHistorySchema.index({ investment: 1, roiDate: 1 }, { unique: true });
roiHistorySchema.index({ user: 1, roiDate: -1 });

export const RoiHistory = mongoose.model("RoiHistory", roiHistorySchema);
