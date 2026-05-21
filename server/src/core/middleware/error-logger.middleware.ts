import { logger } from "@/src/common/utils/logs/logger";
import { Request, Response, NextFunction } from "express";

export function errorLogger(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logger.error("Unhandled error", {
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
  });

  next(err);
}
