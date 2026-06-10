import { COOKIE_OPTIONS } from "../constants.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateReferralCode } from "../utils/generateReferralCode.js";
import { generateToken } from "../utils/generateToken.js";

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, mobileNumber, password, referralCode } = req.body;

  if ([fullName, email, mobileNumber, password].some((field) => !field?.trim())) {
    throw new ApiError(400, "Full name, email, mobile number and password are required");
  }

  const existedUser = await User.findOne({
    $or: [{ email: email.toLowerCase() }, { mobileNumber }],
  });

  if (existedUser) {
    throw new ApiError(409, "User with email or mobile number already exists");
  }

  const parentUser = referralCode
    ? await User.findOne({ referralCode: referralCode.toUpperCase() })
    : null;

  if (referralCode && !parentUser) {
    throw new ApiError(404, "Invalid referral code");
  }

  let newReferralCode = generateReferralCode(fullName);
  while (await User.exists({ referralCode: newReferralCode })) {
    newReferralCode = generateReferralCode(fullName);
  }

  const user = await User.create({
    fullName,
    email,
    mobileNumber,
    password,
    referralCode: newReferralCode,
    referredBy: parentUser?._id || null,
  });

  const createdUser = await User.findById(user._id).select("-password");
  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }
  const accessToken = generateToken(user._id);

  return res
    .status(201)
    .cookie("accessToken", accessToken, COOKIE_OPTIONS)
    .json(new ApiResponse(201, { user: createdUser, accessToken }, "User registered successfully"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password?.trim()) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (user.accountStatus !== "Active") {
    throw new ApiError(403, "Account is not active");
  }

  const accessToken = generateToken(user._id);
  const loggedInUser = await User.findById(user._id).select("-password");

  return res
    .status(200)
    .cookie("accessToken", accessToken, COOKIE_OPTIONS)
    .json(new ApiResponse(200, { user: loggedInUser, accessToken }, "User logged in successfully"));
});

const logoutUser = asyncHandler(async (_, res) => {
  return res
    .status(200)
    .clearCookie("accessToken", COOKIE_OPTIONS)
    .json(new ApiResponse(200, {}, "User logged out successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});

export { getCurrentUser, loginUser, logoutUser, registerUser };
