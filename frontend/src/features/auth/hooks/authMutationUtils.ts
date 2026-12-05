import { HttpStatus } from "@/constants/HttpStatus";

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== "object" || error === null) return fallback;

  const candidate = error as {
    message?: unknown;
    status?: unknown;
    response?: {
      status?: unknown;
      data?: { message?: unknown };
    };
  };
  const responseMessage = candidate.response?.data?.message;

  if (
    (typeof candidate.status === "number" &&
      candidate.status >= HttpStatus.INTERNAL_SERVER_ERROR) ||
    candidate.status === HttpStatus.NOT_FOUND ||
    (typeof candidate.response?.status === "number" &&
      (candidate.response.status === HttpStatus.NOT_FOUND ||
        candidate.response.status >= HttpStatus.INTERNAL_SERVER_ERROR)) ||
    (typeof responseMessage === "string" &&
      responseMessage.toLowerCase() === "internal server error") ||
    (typeof candidate.message === "string" &&
      (candidate.message.toLowerCase() === "internal server error" ||
        /^request failed with status code \d+$/i.test(candidate.message)))
  ) {
    return "Request failed, please try again later.";
  }

  if (typeof responseMessage === "string") return responseMessage;
  if (typeof candidate.message === "string") return candidate.message;
  return fallback;
}
