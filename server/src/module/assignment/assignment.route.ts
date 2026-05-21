import { Router } from "express";
import { requireAuth } from "@/core/middleware/auth.middleware";
import { upload } from "@/core/middleware/multer.middleware";
import assignmentController from "./assignment.controller";

const assignmentRouter: Router = Router();

// Create assignment - uses auth and optional file upload
assignmentRouter.post(
  "/create",
  requireAuth,
  upload.single("file"),
  assignmentController.createAssignmentHandler
);

// Get list of all assignments
assignmentRouter.get("/", assignmentController.getAssignmentsHandler);

// Get detailed info of a single assignment
assignmentRouter.get("/:id", assignmentController.getAssignmentByIdHandler);

// Delete an assignment
assignmentRouter.delete("/:id", requireAuth, assignmentController.deleteAssignmentHandler);

// Submit student answer sheet (creative simulation)
assignmentRouter.post("/:id/submit", assignmentController.submitResultHandler);

// Fetch results for an assignment
assignmentRouter.get("/:id/results", assignmentController.getResultsHandler);

// Download PDF of the question paper
assignmentRouter.get("/:id/pdf", assignmentController.downloadPdfHandler);

export default assignmentRouter;
