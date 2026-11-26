import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import routers from "./models";
import { logger } from "./middlewares/logger";
import { setupSwagger } from "./docs/swagger";
import {
  securityHeaders,
  apiRateLimiter,
  configureCors,
  JSON_BODY_LIMIT,
  sanitizeRequest,
} from "./middlewares/security.middleware";
import {
  globalErrorHandler,
  notFoundHandler,
} from "./middlewares/error.middleware";
import { BRAND } from "../lib/constants/brand";
import { initializeDatabase } from "./utils/db";

import path from "path";
import { exec } from "child_process";
import { startBulkUploadWorker } from "./queues/bulkUploadQueue";

dotenv.config();



const app = express();
app.set("trust proxy", 1);
const MONGO_URI = process.env.MONGO_URI!;
const PORT = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");
app.use(securityHeaders);
app.use(cors(configureCors()));
app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(express.urlencoded({ extended: true, limit: JSON_BODY_LIMIT }));
app.use(sanitizeRequest);
app.use(apiRateLimiter);
app.use(logger);
setupSwagger(app);
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/api", routers);
app.get("/reset-password", (req, res) => {
  const token = req.query.token as string || "";
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  return res.redirect(`${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`);
});
app.use(notFoundHandler);
app.use(globalErrorHandler);

export const startServer = async () => {
  try {
    await initializeDatabase(MONGO_URI);

    // Ensure Redis docker container is running
    await new Promise<void>((resolve) => {
      exec("docker start schooldairies-redis", (error) => {
        if (error) {
          console.warn(`[${BRAND.name}] Warning: Could not start 'schooldairies-redis' container automatically. Make sure Redis is running.`);
        } else {
          console.log(`[${BRAND.name}] Redis container 'schooldairies-redis' started successfully (or already running).`);
        }
        resolve();
      });
    });

    // Start background queue worker
    startBulkUploadWorker();

    return app.listen(PORT, () => {
      console.log(`[${BRAND.name}] Server running at http://localhost:${PORT}`);
      console.log(`[${BRAND.name}] API docs at http://localhost:${PORT}/api/docs`);
    });
  } catch (err) {
    console.error(`[${BRAND.name}] Database connection failed`, err);
    process.exit(1);
  }
};

if (require.main === module) {
  void startServer();
}

export { app };
