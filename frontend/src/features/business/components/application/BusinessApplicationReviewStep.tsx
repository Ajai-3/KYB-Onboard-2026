import { Building2, CheckCircle2, FileText, Pencil } from "lucide-react";
import { DocumentPreview } from "./DocumentPreview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BusinessApplication } from "../../types";
import type { BusinessApplicationFormValues } from "../../schemas/businessApplicationSchema";

interface BusinessApplicationReviewStepProps {
  details: BusinessApplicationFormValues;
  file: File | null;
  previewUrl: string | null;
  currentDocument: BusinessApplication["document"];
  onEditDetails: () => void;
  onEditDocument: () => void;
}

const detailLabels: Array<[keyof BusinessApplicationFormValues, string]> = [
  ["businessName", "Registered business name"], ["registrationNumber", "Registration number"], ["registrationExpiry", "Registration expiry date"], ["ownerName", "Owner or director"], ["contactEmail", "Business contact email"],
];

export function BusinessApplicationReviewStep({ details, file, previewUrl, currentDocument, onEditDetails, onEditDocument }: BusinessApplicationReviewStepProps) {
  const src = file ? previewUrl : currentDocument?.downloadUrl;
  const contentType = file?.type ?? currentDocument?.contentType;
  const name = file?.name ?? currentDocument?.fileName;
  return <div className="grid items-stretch gap-2 lg:min-h-[min(58vh,36rem)] lg:grid-cols-[0.88fr_1.12fr]">
    <Card className="flex min-w-0 flex-col border border-midnight-20 bg-white text-midnight shadow-sm ring-0 gap-0 py-0">
      <CardHeader className="border-b border-midnight-20 px-4 py-3"><CardTitle className="flex items-center gap-2 text-sm"><span className="grid size-8 shrink-0 place-items-center rounded-xl border border-lime-accent/50 bg-lime-accent/25 text-midnight"><CheckCircle2 className="size-4"/></span>Review your application</CardTitle><p className="pl-10 text-xs leading-4 text-midnight-60">Check every detail and the document preview before submitting.</p></CardHeader>
      <div className="flex items-center justify-between gap-2 border-b border-midnight-20 px-4 py-3"><CardTitle className="flex items-center gap-1.5 text-sm"><span className="grid size-7 place-items-center rounded-lg bg-lime-accent/20"><Building2 className="size-4 text-midnight"/></span>Business information</CardTitle><Button type="button" variant="outline" size="sm" className="h-7 gap-1 rounded-full border-midnight-20 bg-white px-2 text-xs text-midnight hover:border-midnight-60 hover:bg-snow hover:text-midnight" onClick={onEditDetails}><Pencil className="size-3"/> Edit</Button></div>
      <CardContent className="flex flex-1 flex-col p-4"><div className="grid flex-1 content-between gap-x-3 gap-y-2 sm:grid-cols-2">{detailLabels.map(([key, label]) => <div key={key} className="min-w-0 border-b border-midnight-20/70 pb-2"><p className="text-[0.7rem] leading-4 text-midnight-60">{label}</p><p className="mt-0.5 break-words text-sm font-medium text-midnight">{details[key]}</p></div>)}</div>
        <div className="mt-3 rounded-lg bg-snow px-3 py-2.5 text-xs leading-4 text-midnight-60">OCR and AI findings are advisory. An admin reviews the original document and makes the final decision.</div>
        <Button type="button" variant="outline" size="sm" className="mt-2 h-8 w-fit gap-1 rounded-full !border-midnight-20 !bg-white !px-3 !text-xs !text-midnight hover:!bg-snow" onClick={onEditDocument}><FileText className="size-3.5"/> Change document</Button>
      </CardContent>
    </Card>

    <div className="flex min-h-0 min-w-0 flex-col">
      {src ? contentType === "application/pdf" ? <DocumentPreview src={src} fileName={name ?? "Registration document.pdf"} title="Registration document review" className="min-h-[22rem] lg:min-h-0"/> : <div className="min-h-[22rem] flex-1 overflow-hidden rounded-lg border border-midnight-20 bg-white lg:min-h-0"><img src={src} alt="Registration document review" className="h-full w-full object-contain"/></div> : <p role="alert" className="text-sm text-red-700">Choose a registration file before submitting.</p>}
    </div>
  </div>;
}
