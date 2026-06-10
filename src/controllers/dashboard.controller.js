import { Investment } from "../models/investment.model.js";
import { ReferralIncome } from "../models/referralIncome.model.js";
import { RoiHistory } from "../models/roiHistory.model.js";
import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { startOfUtcDay } from "../services/roi.service.js";

const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const today = startOfUtcDay();

  const [investmentSummary, dailyRoiSummary, roiHistory, referralIncomeHistory, user] =
    await Promise.all([
      Investment.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: null,
            totalInvestments: { $sum: "$investmentAmount" },
            activeInvestments: {
              $sum: { $cond: [{ $eq: ["$status", "Active"] }, 1, 0] },
            },
            investmentCount: { $sum: 1 },
          },
        },
      ]),
      RoiHistory.aggregate([
        { $match: { user: userId, roiDate: today, status: "Credited" } },
        { $group: { _id: null, dailyRoi: { $sum: "$roiAmount" } } },
      ]),
      RoiHistory.find({ user: userId })
        .populate("investment", "planDetails.name investmentAmount")
        .sort({ roiDate: -1 })
        .limit(30),
      ReferralIncome.find({ receiver: userId })
        .populate("generatedBy", "fullName email referralCode")
        .populate("investment", "investmentAmount planDetails.name")
        .sort({ date: -1 })
        .limit(30),
      User.findById(userId).select("walletBalance totalRoiEarned totalLevelIncomeEarned"),
    ]);

  const totals = investmentSummary[0] || {
    totalInvestments: 0,
    activeInvestments: 0,
    investmentCount: 0,
  };

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        cards: {
          totalInvestments: totals.totalInvestments,
          investmentCount: totals.investmentCount,
          activeInvestments: totals.activeInvestments,
          dailyRoi: dailyRoiSummary[0]?.dailyRoi || 0,
          totalRoiEarned: user.totalRoiEarned,
          totalLevelIncomeEarned: user.totalLevelIncomeEarned,
          walletBalance: user.walletBalance,
        },
        roiHistory,
        referralIncomeHistory,
      },
      "Dashboard fetched successfully"
    )
  );
});

export { getDashboard };
