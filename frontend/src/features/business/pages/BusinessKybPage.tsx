import { ROUTE_PATHS } from "@/app/router/routePaths";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, FileCheck2, LoaderCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBusinessApplicationForm } from "../hooks/useBusinessApplicationForm";
import { useBusinessApplication } from "../hooks/useBusinessApplication";
import { useBusinessApplications } from "../hooks/useBusinessApplications";
import { useSaveBusinessApplication } from "../hooks/useSaveBusinessApplication";
import { useUploadBusinessDocument } from "../hooks/useUploadBusinessDocument";
import { useSubmitBusinessApplication } from "../hooks/useSubmitBusinessApplication";
import { ApplicationStepIndicator } from "../components/application/ApplicationStepIndicator";
import { BusinessApplicationReviewStep } from "../components/application/BusinessApplicationReviewStep";
import { BusinessDetailsStep } from "../components/application/BusinessDetailsStep";
import { BusinessDocumentStep } from "../components/application/BusinessDocumentStep";
import { validateRegistrationDocument } from "../schemas/businessApplicationSchema";

const BUSINESS_DETAIL_FIELDS = ["businessName", "registrationNumber", "registrationExpiry", "ownerName", "contactEmail"] as const;

export default function BusinessKybPage() {
  const { data, isError: draftsCouldNotLoad } = useBusinessApplications(1, "DRAFT", "");
  const applications = data?.applications ?? [];
  const draft = applications.find((application) => application.status === "DRAFT");
  const workspace = useBusinessApplicationForm();
  const { form, step, setStep, documentFile, documentPreviewUrl, setDocumentFile, savedApplicationId, setSavedApplicationId } = workspace;
  const [documentError, setDocumentError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const navigate = useNavigate();
  const saveDraftMutation = useSaveBusinessApplication();
  const uploadMutation = useUploadBusinessDocument();
  const submitMutation = useSubmitBusinessApplication();
  const applicationId = savedApplicationId ?? draft?.id;
  const applicationQuery = useBusinessApplication(applicationId);
  const currentDocument = applicationQuery.data?.document ?? draft?.document ?? null;
  const details = form.watch();
  const busy = saveDraftMutation.isPending || uploadMutation.isPending || submitMutation.isPending;

  useEffect(() => {
    if (!draft || form.formState.isDirty) return;
    form.reset({
      businessName: draft.businessName,
      registrationNumber: draft.registrationNumber,
      registrationExpiry: draft.registrationExpiry.slice(0, 10),
      ownerName: draft.ownerName,
      contactEmail: draft.contactEmail,
    });
    setSavedApplicationId(draft.id);
  }, [draft, form, form.formState.isDirty, setSavedApplicationId]);


  const continueFromDetails = async () => {
    const valid = await form.trigger([...BUSINESS_DETAIL_FIELDS], { shouldFocus: true });
    if (valid) { setSubmitError(""); setStep(2); }
  };

  const continueFromDocument = () => {
    if (!documentFile && !currentDocument) {
      setDocumentError("Choose a PDF or JPG/JPEG registration document.");
      return;
    }
    setDocumentError("");
    setSubmitError("");
    setStep(3);
  };

  const handleDocumentSelect = (file: File | null) => {
    if (!file) return;
    const validationError = validateRegistrationDocument(file);
    if (validationError) { setDocumentError(validationError); return; }
    setDocumentError("");
    setDocumentFile(file);
  };

  const submitApplication = async () => {
    const valid = await form.trigger();
    if (!valid) { setStep(1); return; }
    if (!documentFile && !currentDocument) {
      setDocumentError("Choose a PDF or JPG/JPEG registration document.");
      setStep(2);
      return;
    }

    setSubmitError("");
    try {
      const application = await saveDraftMutation.mutateAsync({
        id: applicationId,
        details: form.getValues(),
        silent: true,
      });
      setSavedApplicationId(application.id);
      if (documentFile) {
        await uploadMutation.mutateAsync({ applicationId: application.id, file: documentFile });
        setDocumentFile(null);
      }
      await submitMutation.mutateAsync(application.id);
      workspace.resetApplicationForm();
      navigate(ROUTE_PATHS.BUSINESS_APPLICATIONS);
    } catch {
      setSubmitError("We couldn’t submit your application. Your details are still here; please try again.");
    }
  };

  const navigationFooter = <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-midnight-20 pt-2">
    <Button type="button" variant="ghost" className="rounded-full text-midnight-60 hover:bg-snow hover:text-midnight" onClick={() => { if (step === 1) navigate(ROUTE_PATHS.HOME); else setStep(step - 1); }}><ArrowLeft/> {step === 1 ? "Home" : "Back"}</Button>
    <Button type="button" className="rounded-full bg-midnight px-5 text-snow hover:bg-midnight-80" disabled={busy} onClick={() => void (step === 1 ? continueFromDetails() : step === 2 ? continueFromDocument() : submitApplication())}>{busy ? <LoaderCircle className="animate-spin"/> : null}{step === 3 ? "Submit application" : step === 1 ? "Continue to document" : "Continue to review"}<ArrowRight/></Button>
  </div>;

  return <main className="mx-auto max-w-6xl px-3 py-1 sm:px-4 sm:py-2">
    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
      <div><p className="text-[0.65rem] font-semibold uppercase leading-3 tracking-[0.18em] text-midnight-60">BUSINESS VERIFICATION</p><h1 className="mt-0 text-lg font-semibold leading-tight tracking-tight sm:text-xl">Prepare your business verification</h1><p className="mt-0 text-xs leading-4 text-midnight-60">Complete each step, then review the full application before submission.</p></div>
      {draft && <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900">Draft in progress</span>}
    </div>

    <ApplicationStepIndicator step={step} onStepChange={(nextStep) => { setSubmitError(""); setStep(nextStep); }}/>

    {step === 1 ? <Card className="border border-midnight-20 bg-white text-midnight shadow-sm ring-0 gap-0 py-0">
      <CardHeader className="border-b border-midnight-20 px-4 py-3"><CardTitle className="flex items-center gap-2 text-sm"><span className="grid size-8 place-items-center rounded-xl border border-lime-accent/50 bg-lime-accent/25 text-midnight"><FileCheck2 className="size-4"/></span>Business information</CardTitle><p className="pl-10 text-xs leading-4 text-midnight-60">Enter the business information as it appears on the registration document.</p></CardHeader>
      <CardContent className="px-3 py-3 sm:px-4 sm:py-4">
        {draftsCouldNotLoad && <p role="status" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">We couldn’t load saved draft details. You can still complete a new application.</p>}
        <BusinessDetailsStep form={form}/>
        {navigationFooter}
      </CardContent>
    </Card> : <>
      {step === 2 ? <BusinessDocumentStep file={documentFile} previewUrl={documentPreviewUrl} currentDocument={currentDocument} error={documentError} onFileSelect={handleDocumentSelect}/> : <BusinessApplicationReviewStep details={details} file={documentFile} previewUrl={documentPreviewUrl} currentDocument={currentDocument} onEditDetails={() => setStep(1)} onEditDocument={() => setStep(2)}/>}
      {submitError && <p role="alert" className="mt-2 text-xs leading-4 text-red-800">{submitError}</p>}
      {navigationFooter}
    </>}
  </main>;
}
