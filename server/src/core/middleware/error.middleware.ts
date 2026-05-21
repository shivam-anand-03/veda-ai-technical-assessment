import { AppError } from "@/src/common/utils/global/error";
import { ErrorRequestHandler } from "express";

export const errorMiddleware: ErrorRequestHandler = (err, req, res, _next) => {
  console.error(
    `[ERROR] ${req.method} ${req.originalUrl} ->`,
    err instanceof AppError ? err.message : err,
  );

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: err.isOperational ? "failed" : "error",
      message: err.message,
      ...(err.details && { details: err.details }),
    });
  }

  if ((err as any).code === "P2002") {
    return res.status(400).json({
      status: "failed",
      message: "Duplicate value , this field must be unique.",
    });
  }

  if ((err as any).code === "P2025") {
    return res.status(404).json({
      status: "failed",
      message: "Record not found.",
    });
  }

  if ((err as any).name === "ZodError") {
    return res.status(400).json({
      status: "failed",
      message: "Validation error",
      details: err.errors,
    });
  }
  return res.status(500).json({
    status: "error",
    message: "Internal server error",
  });
};
