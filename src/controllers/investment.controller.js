import mongoose from "mongoose";
import { Investment } from "../models/investment.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { distributeReferralIncome } from "../services/referral.service.js";

const createInvestment = asyncHandler(async (req, res) => {
  const { investmentAmount, planName, durationDays, dailyRoiPercentage, startDate } = req.body;

  if (!investmentAmount || !planName || !durationDays || dailyRoiPercentage === undefined) {
    throw new ApiError(400, "Investment amount, plan name, duration days and ROI percentage are required");
  }

  const amount = Number(investmentAmount);
  const duration = Number(durationDays);
  const roiPercentage = Number(dailyRoiPercentage);

  if (amount <= 0 || duration <= 0 || roiPercentage < 0) {
    throw new ApiError(400, "Invalid investment details");
  }

  const session = await mongoose.startSession();
  let investment;
  let referralEarnings = [];

  try {
    await session.withTransaction(async () => {
      const investmentStartDate = startDate ? new Date(startDate) : new Date();
      const endDate = new Date(investmentStartDate);
      endDate.setDate(endDate.getDate() + duration);

      [investment] = await Investment.create(
        [
          {
            user: req.user._id,
            investmentAmount: amount,
            planDetails: {
              name: planName,
              durationDays: duration,
            },
            startDate: investmentStartDate,
            endDate,
            dailyRoiPercentage: roiPercentage,
          },
        ],
        { session }
      );

      referralEarnings = await distributeReferralIncome({
        investorId: req.user._id,
        investmentId: investment._id,
        amount,
        session,
      });
    });
  } finally {
    await session.endSession();
  }

  return res
    .status(201)
    .json(new ApiResponse(201, { investment, referralEarnings }, "Investment created successfully"));
});

const getUserInvestments = asyncHandler(async (req, res) => {
  const investments = await Investment.find({ user: req.user._id }).sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, investments, "Investments fetched successfully"));
});

export { createInvestment, getUserInvestments };
