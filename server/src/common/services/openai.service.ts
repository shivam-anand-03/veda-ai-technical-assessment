import axios from "axios";
import { logger } from "../utils/logs/logger";
import { GeminiService, QuestionTypeParam, AssessmentOutput } from "./gemini.service";

export class OpenaiService {
  /**
   * Generates a complete assessment paper based on topic, file text, and parameters using OpenAI.
   */
  static async generateAssessment(
    title: string,
    fileText: string | null,
    questionTypes: QuestionTypeParam[],
    additionalInstructions: string | null,
    clientApiKey?: string
  ): Promise<AssessmentOutput> {
    const apiKey = clientApiKey || process.env.OPENAI_API_KEY;

    if (!apiKey) {
      logger.warn("OpenAI API Key not provided. Falling back to Gemini / rule-based generator.");
      return GeminiService.generateAssessment(title, fileText, questionTypes, additionalInstructions);
    }

    try {
      const prompt = this.buildPrompt(title, fileText, questionTypes, additionalInstructions);

      const responseSchema = {
        type: "json_schema",
        json_schema: {
          name: "assessment_output",
          strict: true,
          schema: {
            type: "object",
            properties: {
              sections: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    instruction: { type: "string" },
                    questions: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          id: { type: "string" },
                          text: { type: "string" },
                          difficulty: { type: "string", enum: ["Easy", "Moderate", "Hard"] },
                          marks: { type: "integer" },
                          type: { type: "string" },
                          options: {
                            type: "array",
                            items: { type: "string" }
                          }
                        },
                        required: ["id", "text", "difficulty", "marks", "type", "options"],
                        additionalProperties: false
                      }
                    }
                  },
                  required: ["title", "instruction", "questions"],
                  additionalProperties: false
                }
              },
              answerKey: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    questionId: { type: "string" },
                    answer: { type: "string" }
                  },
                  required: ["questionId", "answer"],
                  additionalProperties: false
                }
              }
            },
            required: ["sections", "answerKey"],
            additionalProperties: false
          }
        }
      };

      const url = "https://api.openai.com/v1/chat/completions";

      const res = await axios.post(
        url,
        {
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are an expert AI Assessment Creator and Senior Educator. Your task is to generate a professional, structured CBSE/NCERT-style Question Paper. For Multiple Choice Questions, provide exactly 4 elements in the 'options' array. For other question types, provide an empty array [] for 'options'."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          response_format: responseSchema,
          temperature: 0.3
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`
          }
        }
      );

      const textResult = res.data?.choices?.[0]?.message?.content;
      if (!textResult) {
        throw new Error("Empty response from OpenAI API");
      }

      const parsed: AssessmentOutput = JSON.parse(textResult);
      return parsed;
    } catch (error: any) {
      logger.error("OpenAI Generation failed, falling back to Gemini / template generator", {
        error: error.response?.data || error.message
      });
      return GeminiService.generateAssessment(title, fileText, questionTypes, additionalInstructions);
    }
  }

  private static buildPrompt(
    title: string,
    fileText: string | null,
    questionTypes: QuestionTypeParam[],
    additionalInstructions: string | null
  ): string {
    const formattedParams = questionTypes
      .map((q) => `- ${q.count} questions of type "${q.type}", each carrying ${q.marks} marks.`)
      .join("\n");

    return `
Topic/Subject: ${title}
${fileText ? `Source Text Material:\n"""\n${fileText.substring(0, 8000)}\n"""\n` : ""}
Additional Instructions/Exam duration: ${additionalInstructions || "None"}

Generate questions precisely matching these requirements:
${formattedParams}

Rules for Section Organization:
1. Divide questions into sections sequentially (e.g., Section A, Section B, etc.). Group questions of the same type together into one section.
2. For each section, provide a short educational Title (e.g., "Section A - Multiple Choice Questions") and instructions (e.g., "Attempt all questions. Choose the most appropriate option.").
3. For each question, assign a difficulty level ("Easy", "Moderate", or "Hard") according to normal pedagogical distribution.
4. For Multiple Choice Questions, provide exactly 4 options. For other question types, provide an empty array [] in 'options'.
5. Create a unique 'id' string for each question (e.g. "q1", "q2", etc.).
6. Generate a corresponding 'answerKey' at the end containing detailed, scientifically accurate answers/explanations for every generated question.
`;
  }
}
