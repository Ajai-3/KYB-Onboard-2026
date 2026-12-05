import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { EMPTY_DETAILS } from "../types";
import { useBusinessApplicationFormController } from "../hooks/useBusinessApplicationFormController";
import { BusinessApplicationFormContext } from "./businessApplicationFormContext";

export function BusinessApplicationFormProvider() {
  const form = useBusinessApplicationFormController();
  const [step, setStep] = useState(1);
  const [documentFile, setDocumentFileState] = useState<File | null>(null);
  const [documentPreviewUrl, setDocumentPreviewUrl] = useState<string | null>(null);
  const [savedApplicationId, setSavedApplicationId] = useState<string>();

  const setDocumentFile = useCallback((file: File | null) => {
    setDocumentFileState(file);
    setDocumentPreviewUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return file ? URL.createObjectURL(file) : null;
    });
  }, []);

  const resetApplicationForm = useCallback(() => {
    form.reset(EMPTY_DETAILS);
    setStep(1);
    setDocumentFile(null);
    setSavedApplicationId(undefined);
  }, [form, setDocumentFile]);

  useEffect(() => () => {
    if (documentPreviewUrl) URL.revokeObjectURL(documentPreviewUrl);
  }, [documentPreviewUrl]);

  const value = {
    form,
    step,
    setStep,
    documentFile,
    documentPreviewUrl,
    setDocumentFile,
    savedApplicationId,
    setSavedApplicationId,
    resetApplicationForm,
  };

  return <BusinessApplicationFormContext.Provider value={value}><Outlet /></BusinessApplicationFormContext.Provider>;
}
