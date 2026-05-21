import PDFDocument from "pdfkit";
import { AssessmentOutput } from "./gemini.service";

export class PdfService {
  /**
   * Generates a beautifully styled PDF buffer for the given assessment.
   */
  static async generateAssessmentPdf(
    title: string,
    assessment: AssessmentOutput
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        margin: 50,
        size: "A4",
        bufferPages: true,
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      // Calculate total marks dynamically from the questions
      let totalMarks = 0;
      assessment.sections.forEach((sec) => {
        sec.questions.forEach((q) => {
          totalMarks += Number(q.marks || 0);
        });
      });

      // Parse class from title or default to 5th
      let classText = "Class: 5th";
      if (title.toLowerCase().includes("class 8") || title.toLowerCase().includes("grade 8")) {
        classText = "Class: 8th";
      } else if (title.toLowerCase().includes("class 7") || title.toLowerCase().includes("grade 7")) {
        classText = "Class: 7th";
      } else if (title.toLowerCase().includes("class 6") || title.toLowerCase().includes("grade 6")) {
        classText = "Class: 6th";
      }

      // --- DOCUMENT HEADER ---
      doc
        .font("Helvetica-Bold")
        .fontSize(20)
        .fillColor("#262626")
        .text("Delhi Public School, Sector-4, Bokaro", { align: "center" })
        .moveDown(0.2);

      doc
        .font("Helvetica-Bold")
        .fontSize(13)
        .fillColor("#404040")
        .text(`Subject: ${title}`, { align: "center" })
        .text(classText, { align: "center" })
        .moveDown(0.8);

      // Metadata Grid (Time and Marks)
      const initialY = doc.y;
      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor("#262626")
        .text("Time Allowed: 45 minutes", 50, initialY);
      doc
        .font("Helvetica")
        .text(`Maximum Marks: ${totalMarks}`, 400, initialY, { align: "right", width: 145 });
      doc.moveDown(1.2);

      // General Instructions
      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor("#262626")
        .text("All questions are compulsory unless stated otherwise.")
        .moveDown(1.2);

      // Student details line (left aligned)
      doc
        .font("Helvetica")
        .fontSize(10)
        .text("Name: ______________________")
        .moveDown(0.4)
        .text("Roll Number: _________________")
        .moveDown(0.4)
        .text(`${classText} Section: ___________`)
        .moveDown(2);

      // --- QUESTIONS CONTENT ---
      assessment.sections.forEach((section, sIdx) => {
        // Section Header (Centered)
        doc
          .font("Helvetica-Bold")
          .fontSize(14)
          .fillColor("#262626")
          .text(section.title, { align: "center" })
          .moveDown(0.6);

        // Sub-instruction (Left Aligned)
        doc
          .font("Helvetica-Bold")
          .fontSize(11)
          .text("Short Answer Questions")
          .moveDown(0.2);

        doc
          .font("Helvetica-Oblique")
          .fontSize(9.5)
          .fillColor("#404040")
          .text(section.instruction)
          .moveDown(1.0);

        section.questions.forEach((q, idx) => {
          doc
            .font("Helvetica")
            .fontSize(10)
            .fillColor("#262626")
            .text(`${idx + 1}. [${q.difficulty}] ${q.text} [${q.marks} Marks]`, 50, doc.y, {
              width: 495,
              lineGap: 4
            });

          doc.moveDown(0.6);

          // MCQ Options if present
          if (q.options && q.options.length > 0) {
            q.options.forEach((opt, oIdx) => {
              const optChar = String.fromCharCode(97 + oIdx); // a, b, c, d
              doc
                .font("Helvetica")
                .fontSize(9.5)
                .fillColor("#404040")
                .text(`     (${optChar}) ${opt}`, 50, doc.y);
            });
            doc.moveDown(0.8);
          }
        });

        doc.moveDown(1.0);
      });

      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor("#262626")
        .text("End of Question Paper")
        .moveDown(2.5);

      // --- ANSWER KEY (Appends directly on same page) ---
      doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .fillColor("#262626")
        .text("Answer Key:")
        .moveDown(0.8);

      assessment.answerKey.forEach((ans, idx) => {
        doc
          .font("Helvetica")
          .fontSize(9.5)
          .fillColor("#404040")
          .text(`${idx + 1}. ${ans.answer}`, {
            width: 495,
            lineGap: 3
          })
          .moveDown(0.8);
      });

      // --- GLOBAL PAGE NUMBERING ---
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor("#737373")
          .text(
            `Page ${i + 1} of ${range.count}`,
            50,
            doc.page.height - 30,
            { align: "center" }
          );
      }

      doc.end();
    });
  }
}
