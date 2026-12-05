import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiClient from "@/app/api/AxiosInstance";
import type { ApiEnvelope } from "../types";
import { BUSINESS_APPLICATIONS_KEY } from "./useBusinessApplications";

interface UploadBusinessDocumentInput { applicationId: string; file: File }
interface UploadAuthorization { documentId: string; uploadUrl: string; fields: Record<string, string> }

async function uploadBusinessDocument({ applicationId, file }: UploadBusinessDocumentInput): Promise<void> {
  const authorized = await apiClient.post<ApiEnvelope<{ upload: UploadAuthorization }>>(
    `/business/applications/${applicationId}/upload-url`,
    { originalFileName: file.name, contentType: file.type, sizeBytes: file.size },
  );
  const { upload } = authorized.data.data;
  const formData = new FormData();
  Object.entries(upload.fields).forEach(([key, value]) => formData.append(key, value));
  formData.append("file", file);
  const response = await fetch(upload.uploadUrl, { method: "POST", body: formData });
  if (!response.ok) throw new Error("The document upload failed. Please try again.");
  await apiClient.post(`/business/applications/${applicationId}/upload-complete`, { documentId: upload.documentId });
}

export function useUploadBusinessDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadBusinessDocument,
    onSuccess: async (_data, { applicationId }) => {
      await queryClient.invalidateQueries({ queryKey: [...BUSINESS_APPLICATIONS_KEY, applicationId] });
      await queryClient.invalidateQueries({ queryKey: BUSINESS_APPLICATIONS_KEY });
    },
    onError: () => toast.error("The registration document could not be uploaded."),
  });
}
