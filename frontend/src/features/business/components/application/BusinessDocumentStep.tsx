import { FileCheck2, FileUp } from "lucide-react";
import { DocumentPreview } from "./DocumentPreview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BusinessApplication } from "../../types";

interface BusinessDocumentStepProps {
  file: File | null;
  previewUrl: string | null;
  currentDocument: BusinessApplication["document"];
  error: string;
  onFileSelect: (file: File | null) => void;
}

export function BusinessDocumentStep({ file, previewUrl, currentDocument, error, onFileSelect }: BusinessDocumentStepProps) {
  const previewSource = file ? previewUrl : currentDocument?.downloadUrl;
  const contentType = file?.type ?? currentDocument?.contentType;
  const fileName = file?.name ?? currentDocument?.fileName;

  return <div className="grid items-stretch gap-2 lg:h-[min(62vh,38rem)] lg:min-h-[22rem] lg:grid-cols-[0.85fr_1.15fr]">
    <Card className="order-1 min-h-0 border border-midnight-20 bg-white text-midnight shadow-sm ring-0 gap-0 py-0 lg:order-1">
      <CardHeader className="border-b border-midnight-20 px-4 py-3"><CardTitle className="flex items-center gap-2 text-sm"><span className="grid size-8 place-items-center rounded-xl border border-lime-accent/50 bg-lime-accent/25 text-midnight"><FileUp className="size-4"/></span>Registration document</CardTitle><p className="pl-10 text-xs leading-4 text-midnight-60">Upload one PDF or JPG/JPEG file. Maximum file size is 5 MB.</p></CardHeader>
      <div className="flex items-center gap-1.5 border-b border-midnight-20 px-4 py-3"><span className="grid size-7 place-items-center rounded-lg bg-lime-accent/20"><FileUp className="size-3.5 text-midnight"/></span><div><h3 className="text-sm font-semibold leading-4">Choose registration document</h3><p className="text-xs leading-4 text-midnight-60">PDF or JPG/JPEG only, up to 5 MB.</p></div></div>
      <CardContent className="flex flex-1 flex-col justify-center gap-3 p-4">
        <label className="flex min-h-32 flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-midnight-40 bg-snow/70 px-4 py-4 text-center transition hover:border-midnight-60 hover:bg-snow"><span className="grid size-9 place-items-center rounded-lg bg-midnight text-lime-accent"><FileUp className="size-4"/></span><span className="mt-2 max-w-full truncate text-sm font-semibold">{fileName ?? "Choose a registration file"}</span><span className="mt-0.5 text-xs text-midnight-60">Select a PDF, JPG, or JPEG</span><input className="sr-only" type="file" accept="application/pdf,.pdf,image/jpeg,.jpg,.jpeg" onChange={(event) => onFileSelect(event.target.files?.[0] ?? null)}/></label>
        {file && <p className="flex items-center gap-2 text-xs text-midnight-80"><FileCheck2 className="size-4 shrink-0 text-emerald-700"/><span className="min-w-0 truncate">{file.name}</span><span className="ml-auto shrink-0 text-midnight-60">{(file.size / 1024 / 1024).toFixed(2)} MB</span></p>}
        {error && <p role="alert" className="text-xs font-medium text-red-700">{error}</p>}
      </CardContent>
    </Card>

    <div className="order-2 flex min-h-0 min-w-0 flex-col lg:order-2">
      <p className="mb-1 truncate text-xs leading-4 text-midnight-60">{fileName ?? "Preview the selected registration document"}</p>
      {previewSource ? contentType === "application/pdf" ? <DocumentPreview src={previewSource} fileName={fileName ?? "Registration document.pdf"} title="Registration document preview" className="min-h-0"/> : <div className="min-h-0 flex-1 overflow-hidden rounded-lg border border-midnight-20 bg-white"><img src={previewSource} alt="Registration document preview" className="h-full w-full object-contain"/></div> : <div className="grid min-h-40 flex-1 place-items-center rounded-lg border border-midnight-20 bg-snow text-center text-sm text-midnight-60"><p>Choose a file to see its preview here.</p></div>}
    </div>
  </div>;
}
