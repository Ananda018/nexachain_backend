import mongoose, { Schema } from "mongoose";

const referralIncomeSchema = new Schema(
  {
    receiver: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    generatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    investment: {
      type: Schema.Types.ObjectId,
      ref: "Investment",
      default: null,
      index: true,
    },
    level: {
      type: Number,
      required: true,
      min: 1,
      index: true,
    },
    incomeAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

referralIncomeSchema.index(
  { receiver: 1, generatedBy: 1, investment: 1, level: 1 },
  { unique: true, partialFilterExpression: { investment: { $type: "objectId" } } }
);

export const ReferralIncome = mongoose.model("ReferralIncome", referralIncomeSchema);
