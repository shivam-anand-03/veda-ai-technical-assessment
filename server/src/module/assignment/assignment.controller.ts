import { Request, Response } from "express";
import { ApiResponse, AsyncHandler, getAuth } from "@/common/utils/global/api";
import { NotFoundError, ValidationError } from "@/common/utils/global/error";
import { db } from "@/core/database/mongodb";
import pdf from "pdf-parse";
import assessmentQueue from "@/common/queue/assessment.queue";
import { PdfService } from "@/common/services/pdf.service";

class AssignmentController {
  createAssignmentHandler = AsyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { userId } = await getAuth(req);
      const { title, dueDate, questionTypes, additionalInstructions, openaiApiKey } = req.body;
      const apiKeyToUse = openaiApiKey || req.headers["x-openai-api-key"] || undefined;

      if (!title || !dueDate || !questionTypes) {
        throw new ValidationError("Title, due date, and question types are required.");
      }

      let parsedQuestionTypes;
      try {
        parsedQuestionTypes = typeof questionTypes === "string" ? JSON.parse(questionTypes) : questionTypes;
      } catch (err) {
        throw new ValidationError("Invalid format for questionTypes.");
      }

      // Parse file if uploaded
      let extractedText: string | null = null;
      if (req.file) {
        try {
          if (req.file.mimetype === "application/pdf") {
            const parsedPdf = await pdf(req.file.buffer);
            extractedText = parsedPdf.text;
          } else {
            extractedText = req.file.buffer.toString("utf8");
          }
        } catch (error: any) {
          console.error("Error reading file:", error);
          throw new ValidationError("Failed to parse the uploaded file.");
        }
      }

      // Create Assignment in DB
      const assignment = await db.assignment.create({
        data: {
          title,
          dueDate: new Date(dueDate),
          questionTypes: parsedQuestionTypes,
          additionalInstructions: additionalInstructions || null,
          status: "PENDING",
        },
      });

      // Queue the AI generation job
      await assessmentQueue.queueGeneration({
        assignmentId: assignment.id,
        title: assignment.title,
        fileText: extractedText,
        questionTypes: parsedQuestionTypes,
        additionalInstructions: additionalInstructions || null,
        teacherId: userId,
        openaiApiKey: apiKeyToUse ? String(apiKeyToUse) : undefined,
      });

      res.status(201).json(
        new ApiResponse("Assignment creation initiated successfully.", assignment)
      );
    }
  );

  getAssignmentsHandler = AsyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { search } = req.query;

      let filter: any = {};
      if (search) {
        filter.title = {
          contains: search as string,
          mode: "insensitive",
        };
      }

      const assignments = await db.assignment.findMany({
        where: filter,
        orderBy: { createdAt: "desc" },
      });

      res.status(200).json(
        new ApiResponse("Assignments fetched successfully.", assignments)
      );
    }
  );

  getAssignmentByIdHandler = AsyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const id = req.params.id as string;

      const assignment = await db.assignment.findUnique({
        where: { id },
      });

      if (!assignment) {
        throw new NotFoundError("Assignment not found.");
      }

      res.status(200).json(
        new ApiResponse("Assignment fetched successfully.", assignment)
      );
    }
  );

  deleteAssignmentHandler = AsyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const id = req.params.id as string;

      const assignment = await db.assignment.findUnique({
        where: { id },
      });

      if (!assignment) {
        throw new NotFoundError("Assignment not found.");
      }

      await db.assignment.delete({
        where: { id },
      });

      res.status(200).json(
        new ApiResponse("Assignment deleted successfully.", { id })
      );
    }
  );

  submitResultHandler = AsyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const id = req.params.id as string;
      const { studentName, rollNumber, section, answers } = req.body;

      if (!studentName || !rollNumber || !section || !answers) {
        throw new ValidationError("Student name, roll number, section, and answers are required.");
      }

      const assignment = await db.assignment.findUnique({
        where: { id },
      });

      if (!assignment) {
        throw new NotFoundError("Assignment not found.");
      }

      // Optional: Calculate a simple mock score based on answers matching answer key references
      let score = 0;
      let totalQuestions = 0;

      if (assignment.questions) {
        const sections = assignment.questions as any[];
        sections.forEach((sec: any) => {
          if (sec.questions) {
            sec.questions.forEach((q: any) => {
              totalQuestions++;
              // Simply assign correct or check MCQ matches
              const studentAnswer = answers[q.id];
              if (studentAnswer && studentAnswer.length > 0) {
                // If there's an answer key
                const answerKeyItem = (assignment.answerKey as any[])?.find(
                  (ak: any) => ak.questionId === q.id
                );
                if (answerKeyItem) {
                  // For a simplified check, if the student selected the correct letter/text or written content
                  const isCorrect = answerKeyItem.answer.toLowerCase().includes(studentAnswer.toLowerCase()) || 
                                    studentAnswer.toLowerCase().includes(answerKeyItem.answer.toLowerCase());
                  if (isCorrect) {
                    score += q.marks;
                  } else {
                    // Give partial marks for short/numerical if not empty
                    score += Math.round(q.marks * 0.5);
                  }
                } else {
                  score += q.marks; // Fallback default
                }
              }
            });
          }
        });
      }

      const result = await db.result.create({
        data: {
          assignmentId: id,
          studentName,
          rollNumber,
          section,
          answers,
          score: score,
        },
      });

      res.status(201).json(
        new ApiResponse("Student submission recorded successfully.", {
          result,
          score,
          totalQuestions,
        })
      );
    }
  );

  getResultsHandler = AsyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const id = req.params.id as string;

      const results = await db.result.findMany({
        where: { assignmentId: id },
        orderBy: { submittedAt: "desc" },
      });

      res.status(200).json(
        new ApiResponse("Results fetched successfully.", results)
      );
    }
  );

  downloadPdfHandler = AsyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const id = req.params.id as string;

      const assignment = await db.assignment.findUnique({
        where: { id },
      });

      if (!assignment || !assignment.questions) {
        throw new NotFoundError("Assignment or generated questions not found.");
      }

      const pdfBuffer = await PdfService.generateAssessmentPdf(
        assignment.title,
        {
          sections: assignment.questions as any,
          answerKey: assignment.answerKey as any,
        }
      );

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${assignment.title.replace(/\s+/g, "_")}_Question_Paper.pdf"`
      );
      res.send(pdfBuffer);
    }
  );
}

export default new AssignmentController();
