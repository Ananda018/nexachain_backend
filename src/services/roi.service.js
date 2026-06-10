import mongoose from "mongoose";
import { Investment } from "../models/investment.model.js";
import { RoiHistory } from "../models/roiHistory.model.js";
import { User } from "../models/user.model.js";

const startOfUtcDay = (date = new Date()) => {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};

const processDailyRoi = async (date = new Date()) => {
  const roiDate = startOfUtcDay(date);
  const now = new Date();
  const investments = await Investment.find({
    status: "Active",
    startDate: { $lte: now },
    endDate: { $gte: roiDate },
  });

  const summary = {
    processed: 0,
    skipped: 0,
    completed: 0,
    failed: 0,
  };

  for (const investment of investments) {
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const roiAmount = Number(
          ((investment.investmentAmount * investment.dailyRoiPercentage) / 100).toFixed(2)
        );

        const roiResult = await RoiHistory.updateOne(
          { investment: investment._id, roiDate },
          {
            $setOnInsert: {
              user: investment.user,
              investment: investment._id,
              roiAmount,
              roiDate,
              status: "Credited",
            },
          },
          { upsert: true, session }
        );

        if (roiResult.upsertedCount !== 1) {
          summary.skipped += 1;
          return;
        }

        await User.updateOne(
          { _id: investment.user },
          {
            $inc: {
              walletBalance: roiAmount,
              totalRoiEarned: roiAmount,
            },
          },
          { session }
        );

        if (investment.endDate <= now) {
          await Investment.updateOne(
            { _id: investment._id },
            { $set: { status: "Completed" } },
            { session }
          );
          summary.completed += 1;
        }

        summary.processed += 1;
      });
    } catch (error) {
      summary.failed += 1;
      console.error(`ROI failed for investment ${investment._id}:`, error.message);
    } finally {
      await session.endSession();
    }
  }

  return summary;
};

export { processDailyRoi, startOfUtcDay };
