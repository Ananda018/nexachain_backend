import cron from "node-cron";
import { processDailyRoi } from "../services/roi.service.js";

const startRoiCron = () => {
  if (process.env.ENABLE_CRON === "false") {
    console.log("ROI cron is disabled");
    return;
  }

  cron.schedule(
    "0 0 * * *",
    async () => {
      console.log("Daily ROI cron started");
      const summary = await processDailyRoi();
      console.log("Daily ROI cron finished:", summary);
    },
    {
      timezone: process.env.CRON_TIMEZONE || "Asia/Kolkata",
    }
  );
};

export { startRoiCron };
