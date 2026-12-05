import { useContext } from "react";
import { BusinessApplicationFormContext } from "../providers/businessApplicationFormContext";

export function useBusinessApplicationForm() {
  const context = useContext(BusinessApplicationFormContext);
  if (!context) throw new Error("useBusinessApplicationForm must be used inside BusinessApplicationFormProvider");
  return context;
}
