import type {
  AiBusinessReviewResponse,
  BusinessDetails,
} from "../../../domain/types/application.types.js";

export interface IAiBusinessReviewService {
  readonly modelName: string;
  review(input: {
    submitted: BusinessDetails;
    extractedText: string;
  }): Promise<AiBusinessReviewResponse>;
}
