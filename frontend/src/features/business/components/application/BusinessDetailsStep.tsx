import type { ChangeEvent } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { BusinessApplicationFormValues } from "../../schemas/businessApplicationSchema";

const fields: Array<{ key: keyof BusinessApplicationFormValues; label: string; type: string; placeholder: string }> = [
  { key: "businessName", label: "Registered business name", type: "text", placeholder: "ABC Technologies Pvt Ltd" },
  { key: "registrationNumber", label: "Registration number", type: "text", placeholder: "U62099DL2026PTC123456" },
  { key: "registrationExpiry", label: "Registration expiry date", type: "date", placeholder: "" },
  { key: "ownerName", label: "Owner or director name", type: "text", placeholder: "Full name" },
  { key: "contactEmail", label: "Business contact email", type: "email", placeholder: "name@company.com" },
];

export function BusinessDetailsStep({ form }: { form: UseFormReturn<BusinessApplicationFormValues> }) {
  return <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
    {fields.map((field) => {
      const error = form.formState.errors[field.key]?.message;
      const registration = form.register(field.key);
      const onChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (field.key === "registrationNumber") event.currentTarget.value = event.currentTarget.value.toUpperCase();
        void registration.onChange(event);
      };
      return <label key={field.key} className={`block text-sm font-medium text-midnight-80 ${field.key === "businessName" || field.key === "registrationNumber" ? "sm:col-span-2" : ""}`}>
        {field.label}
        <input {...registration} onChange={onChange} autoCapitalize={field.key === "registrationNumber" ? "characters" : undefined} maxLength={field.key === "registrationNumber" ? 21 : undefined} aria-invalid={Boolean(error)} aria-describedby={`${field.key}-error`} className={`mt-1 h-10 w-full rounded-xl border bg-snow px-3.5 text-sm text-midnight outline-none transition placeholder:text-midnight-40 focus:ring-2 focus:ring-lime-accent/70 ${error ? "border-red-600 focus:border-red-600" : "border-midnight-20 focus:border-midnight-60"}`} type={field.type} placeholder={field.placeholder}/>
        {error && <span id={`${field.key}-error`} role="alert" className="mt-0.5 block text-xs font-medium text-red-700">{error}</span>}
      </label>;
    })}
  </div>;
}
