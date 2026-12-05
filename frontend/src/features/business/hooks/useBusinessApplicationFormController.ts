import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EMPTY_DETAILS } from "../types";
import { businessApplicationSchema, type BusinessApplicationFormValues } from "../schemas/businessApplicationSchema";

export function useBusinessApplicationFormController() {
  return useForm<BusinessApplicationFormValues>({
    resolver: zodResolver(businessApplicationSchema),
    defaultValues: EMPTY_DETAILS,
    mode: "onTouched",
    reValidateMode: "onChange",
  });
}
