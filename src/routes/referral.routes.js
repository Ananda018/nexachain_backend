import { Router } from "express";
import {
  getDirectReferrals,
  getReferralTree,
} from "../controllers/referral.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/direct").get(getDirectReferrals);
router.route("/tree").get(getReferralTree);

export default router;
