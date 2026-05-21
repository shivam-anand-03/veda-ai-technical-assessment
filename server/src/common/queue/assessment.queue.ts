import { type Job } from "bullmq";
import { BaseQueueService } from "../services/base-queue.service";
import { db } from "@/core/database/mongodb";
import { logger } from "../utils/logs/logger";
import { GeminiService, QuestionTypeParam } from "../services/gemini.service";
import { OpenaiService } from "../services/openai.service";
import { socketService } from "../services/socket.service";

export interface AssessmentJobData {
  assignmentId: string;
  title: string;
  fileText: string | null;
  questionTypes: QuestionTypeParam[];
  additionalInstructions: string | null;
  teacherId: string;
  openaiApiKey?: string;
}

export class AssessmentQueue extends BaseQueueService<AssessmentJobData> {
  constructor() {
    super("assessment-queue", 5); // Allow up to 5 concurrent generation jobs
  }

  async handler(job: Job<AssessmentJobData>): Promise<void> {
    const { assignmentId, title, fileText, questionTypes, additionalInstructions, teacherId, openaiApiKey } = job.data;

    try {
      logger.info(`Processing assessment generation for assignment ${assignmentId}`);

      // 1. Update status to PROCESSING
      await db.assignment.update({
        where: { id: assignmentId },
        data: { status: "PROCESSING" }
      });

      // 2. Notify frontend via socket
      if (socketService) {
        await socketService.publish("assignment:status", {
          userId: teacherId,
          assignmentId,
          status: "PROCESSING"
        });
      }

      // 3. Generate using OpenAI / fallback
      const output = await OpenaiService.generateAssessment(
        title,
        fileText,
        questionTypes,
        additionalInstructions,
        openaiApiKey
      );

      // 4. Save to DB
      const updated = await db.assignment.update({
        where: { id: assignmentId },
        data: {
          questions: output.sections as any,
          answerKey: output.answerKey as any,
          status: "COMPLETED"
        }
      });

      // 5. Notify frontend of completion
      if (socketService) {
        await socketService.publish("assignment:status", {
          userId: teacherId,
          assignmentId,
          status: "COMPLETED",
          assignment: updated
        });
      }

      logger.info(`Successfully completed assessment generation for assignment ${assignmentId}`);
    } catch (error: any) {
      logger.error(`Error occurred while generating assessment ${assignmentId}`, { error: error.message });

      // Update status to FAILED
      await db.assignment.update({
        where: { id: assignmentId },
        data: { status: "FAILED" }
      });

      // Notify frontend of failure
      if (socketService) {
        await socketService.publish("assignment:status", {
          userId: teacherId,
          assignmentId,
          status: "FAILED",
          error: error.message
        });
      }

      throw error;
    }
  }

  /**
   * Helper to queue a generation job
   */
  public async queueGeneration(data: AssessmentJobData) {
    return this.addJob(`generate-${data.assignmentId}`, data);
  }
}

export default new AssessmentQueue();
