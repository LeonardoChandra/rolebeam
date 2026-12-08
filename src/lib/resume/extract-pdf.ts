import pdf from "pdf-parse/lib/pdf-parse.js";

const MAX_PDF_SIZE = 5 * 1024 * 1024;
const MAX_EXTRACTED_TEXT_LENGTH = 100_000;

export async function extractPdfText(file: File): Promise<string> {
  if (file.size === 0) {
    throw new Error("The uploaded file is empty.");
  }

  if (file.size > MAX_PDF_SIZE) {
    throw new Error("PDF file must not exceed 5 MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // Basic PDF signature validation.
  const signature = buffer.subarray(0, 5).toString("ascii");

  if (signature !== "%PDF-") {
    throw new Error("The uploaded file is not a valid PDF.");
  }

  const result = await pdf(buffer);

  const extractedText = result.text
    .replace(/\u0000/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!extractedText) {
    throw new Error("No readable text was found. This may be a scanned PDF.");
  }

  return extractedText.slice(0, MAX_EXTRACTED_TEXT_LENGTH);
}
