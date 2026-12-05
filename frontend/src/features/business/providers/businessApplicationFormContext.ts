import { createContext } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { BusinessApplicationFormValues } from "../schemas/businessApplicationSchema";

export interface BusinessApplicationFormContextValue {
  form: UseFormReturn<BusinessApplicationFormValues>;
  step: number;
  setStep: (step: number) => void;
  documentFile: File | null;
  documentPreviewUrl: string | null;
  setDocumentFile: (file: File | null) => void;
  savedApplicationId: string | undefined;
  setSavedApplicationId: (id: string | undefined) => void;
  resetApplicationForm: () => void;
}

export const BusinessApplicationFormContext = createContext<BusinessApplicationFormContextValue | null>(null);
