import { Router } from "express";
import {
  createInvestment,
  getUserInvestments,
} from "../controllers/investment.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/").post(createInvestment).get(getUserInvestments);

export default router;
