import dotenv from "dotenv";
import { app } from "./app.js";
import { startRoiCron } from "./cron/roi.cron.js";
import connectDB from "./db/index.js";

dotenv.config({ path: "./.env" });

connectDB()
  .then(() => {
    const port = process.env.PORT || 8000;

    app.on("error", (error) => {
      console.log("Error:", error);
    });

    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });

    startRoiCron();
  })
  .catch((error) => {
    console.log("Database connection failed:", error);
  });
