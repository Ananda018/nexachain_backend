import mongoose, { Schema } from "mongoose";

const investmentSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    investmentAmount: {
      type: Number,
      required: true,
      min: 1,
    },
    planDetails: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      durationDays: {
        type: Number,
        required: true,
        min: 1,
      },
    },
    startDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    endDate: {
      type: Date,
      required: true,
      index: true,
    },
    dailyRoiPercentage: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Active", "Completed", "Cancelled"],
      default: "Active",
      index: true,
    },
  },
  { timestamps: true }
);

investmentSchema.index({ user: 1, status: 1, createdAt: -1 });

export const Investment = mongoose.model("Investment", investmentSchema);
