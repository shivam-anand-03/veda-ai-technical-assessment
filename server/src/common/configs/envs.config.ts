import dotenv from "dotenv";
import path from "path";
import { existsSync } from "fs";
import { version } from "../../../package.json";
import { logger } from "../utils/logs/logger";

const rootEnvPath = path.resolve(__dirname, "../../../.env");

if (existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
  logger.info("⚙️ ENV LOADED:", rootEnvPath);
} else {
  dotenv.config();
  logger.info("⚙️ Loaded default .env");
}

type Environment = "development" | "production" | "test" | "staging";

export const envs = {
  NODE_ENV: (process.env.NODE_ENV || "development") as Environment,
  PORT: parseInt(process.env.PORT || "5030", 10),
  VERSION: process.env.APP_VERSION || version,
  CLIENT_APP_URL: process.env.CLIENT_WEB_APP_URL as string,
  SERVER_APP_URL: process.env.SERVER_APP_URL as string,

  // DATABASE CONFIGS
  DATABASE_URL: process.env.DATABASE_URL as string,

  // REDIS CONFIGS
  REDIS_HOST: process.env.REDIS_HOST as string,
  REDIS_PORT: process.env.REDIS_PORT as string,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD as string,

  OPENAI_API_KEY: process.env.OPENAI_API_KEY as string,
};
