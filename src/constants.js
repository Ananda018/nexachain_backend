export const DB_NAME = "nexachain";

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
};

export const REFERRAL_LEVEL_RATES = [0.05, 0.03, 0.02];
