import { tmpdir } from "node:os";
import { promisify } from "node:util";
import { env } from "../config/env.js";
import { injectable } from "inversify";
import { basename, join } from "node:path";
import { createWorker } from "tesseract.js";
import { execFile as execFileCallback } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import type { IDocumentTextExtractor } from "../../applications/interface/services/IDocumentTextExtractor.js";
import { logger } from "../../shared/utils/logger.js";

const execFile = promisify(execFileCallback);
const MAX_PDF_PAGES = 10;

@injectable()
export class TesseractDocumentTextExtractor implements IDocumentTextExtractor {
  readonly engineName = "Poppler text extraction + Tesseract.js OCR";

  async extractText(file: Buffer, contentType: string): Promise<string> {
    const hasPdfSignature = file.subarray(0, 5).toString("ascii") === "%PDF-";
    const isPdf = contentType === "application/pdf" || hasPdfSignature;
    logger.debug("Document extraction started", {
      contentType,
      fileBytes: file.length,
      hasPdfSignature,
      isPdf,
      ocrLanguage: env.ocr.language,
    });

    if (isPdf) {
      logger.debug("Attempting embedded PDF text extraction");
      const embeddedText = await this.extractPdfText(file);
      if (this.hasReadableText(embeddedText)) {
        logger.info("Document text extracted", {
          method: "PDF_TEXT_LAYER",
          extractedCharacterCount: embeddedText.length,
        });
        return embeddedText;
      }
      logger.debug("PDF text layer was empty or too short; using OCR fallback", {
        extractedCharacterCount: embeddedText.length,
        alphanumericCharacterCount: this.countAlphanumericCharacters(embeddedText),
      });
    }

    logger.debug("Initializing Tesseract worker", { language: env.ocr.language });
    const images = isPdf ? await this.renderPdf(file) : [file];
    const worker = await createWorker(env.ocr.language);
    try {
      const pages: string[] = [];
      for (const [pageIndex, image] of images.entries()) {
        logger.debug("Tesseract OCR page started", {
          page: pageIndex + 1,
          imageBytes: image.length,
        });
        const result = await worker.recognize(image);
        const pageText = result.data.text.trim();
        pages.push(pageText);
        logger.debug("Tesseract OCR page completed", {
          page: pageIndex + 1,
          extractedCharacterCount: pageText.length,
        });
      }
      const extractedText = pages.filter(Boolean).join("\n\n");
      logger.info("Document text extracted", {
        method: isPdf ? "PDF_OCR_FALLBACK" : "IMAGE_OCR",
        renderedPageCount: images.length,
        extractedCharacterCount: extractedText.length,
      });
      return extractedText;
    } finally {
      await worker.terminate();
    }
  }

  private async extractPdfText(file: Buffer): Promise<string> {
    const workingDirectory = await mkdtemp(join(tmpdir(), "kyb-pdf-text-"));
    const inputPath = join(workingDirectory, "source.pdf");
    try {
      await writeFile(inputPath, file, { mode: 0o600 });
      logger.debug("Running pdftotext on uploaded PDF", { fileBytes: file.length });
      const { stdout } = await execFile("pdftotext", [
        "-layout",
        "-enc",
        "UTF-8",
        inputPath,
        "-",
      ], { timeout: 60_000, maxBuffer: 2_000_000 });
      const text = stdout.trim();
      logger.debug("pdftotext completed", {
        extractedCharacterCount: text.length,
        alphanumericCharacterCount: this.countAlphanumericCharacters(text),
      });
      return text;
    } catch (error) {
      // Scanned PDFs may have no text layer; fall back to rendering and OCR.
      logger.warn("PDF text layer extraction failed; falling back to OCR", {
        errorType: error instanceof Error ? error.name : "Unknown error",
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      return "";
    } finally {
      await rm(workingDirectory, { recursive: true, force: true });
    }
  }

  private hasReadableText(text: string): boolean {
    return this.countAlphanumericCharacters(text) >= 12;
  }

  private countAlphanumericCharacters(text: string): number {
    return text.match(/[\p{L}\p{N}]/gu)?.length ?? 0;
  }

  private async renderPdf(file: Buffer): Promise<Buffer[]> {
    const workingDirectory = await mkdtemp(join(tmpdir(), "kyb-ocr-"));
    const inputPath = join(workingDirectory, "source.pdf");
    const outputPrefix = join(workingDirectory, "page");
    try {
      await writeFile(inputPath, file, { mode: 0o600 });
      logger.debug("Rendering PDF pages for OCR", {
        renderer: env.ocr.pdfToPpmPath,
        resolutionDpi: 160,
        maxPages: MAX_PDF_PAGES,
        fileBytes: file.length,
      });
      await execFile(env.ocr.pdfToPpmPath, [
        "-png",
        "-r",
        "160",
        "-f",
        "1",
        "-l",
        String(MAX_PDF_PAGES + 1),
        inputPath,
        outputPrefix,
      ], { timeout: 60_000, maxBuffer: 2_000_000 });
      const files = (await readdir(workingDirectory))
        .filter((fileName) => fileName.startsWith("page-") && fileName.endsWith(".png"))
        .sort((left, right) => {
          const leftNumber = Number(/page-(\d+)\.png$/.exec(left)?.[1] ?? 0);
          const rightNumber = Number(/page-(\d+)\.png$/.exec(right)?.[1] ?? 0);
          return leftNumber - rightNumber;
        });
      if (files.length === 0 || files.length > MAX_PDF_PAGES) {
        throw new Error("PDF_PAGE_LIMIT_OR_RENDER_ERROR");
      }
      const images = await Promise.all(
        files.map((fileName) => readFile(join(workingDirectory, basename(fileName)))),
      );
      logger.debug("PDF page rendering completed", {
        renderedPageCount: images.length,
        renderedImageBytes: images.map((image) => image.length),
      });
      return images;
    } finally {
      await rm(workingDirectory, { recursive: true, force: true });
    }
  }
}
