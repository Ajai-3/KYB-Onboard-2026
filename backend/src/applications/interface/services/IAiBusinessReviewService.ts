import type {
  AiReviewFindings,
  BusinessDetails,
  ExtractedBusinessFields,
  FieldComparison,
} from "../../../domain/types/application.types.js";

export interface IAiBusinessReviewService {
  readonly modelName: string;
  review(input: {
    submitted: BusinessDetails;
    extracted: ExtractedBusinessFields;
    comparisons: FieldComparison[];
    extractedText: string;
  }): Promise<AiReviewFindings>;
}
