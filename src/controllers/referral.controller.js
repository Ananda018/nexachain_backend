import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildReferralTree } from "../services/referral.service.js";

const getDirectReferrals = asyncHandler(async (req, res) => {
  const referrals = await User.find({ referredBy: req.user._id })
    .select("fullName email mobileNumber referralCode accountStatus createdAt")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, referrals, "Direct referrals fetched successfully"));
});

const getReferralTree = asyncHandler(async (req, res) => {
  const tree = await buildReferralTree(req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, tree, "Referral tree fetched successfully"));
});

export { getDirectReferrals, getReferralTree };
