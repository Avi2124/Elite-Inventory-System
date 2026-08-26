import axios from "axios";

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong."
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data?.message === "string") {
      return data.message;
    }

    if (
      Array.isArray(data?.message) &&
      data.message.length > 0
    ) {
      return data.message.join(", ");
    }

    if (
      typeof data?.error === "string"
    ) {
      return data.error;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}