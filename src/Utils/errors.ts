import { AxiosError, isAxiosError } from 'axios';

interface ApiErrorBody {
  message?:
    | string
    | {
        messages?: { message?: string }[];
        messageTypeName?: string;
      };
  title?: string;
}

/**
 * Extracts a human readable message from an unknown thrown value, understanding
 * the shapes returned by the Mattlob API.
 */
export const getErrorMessage = (error: unknown, fallback = 'Something went wrong'): string => {
  if (isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiErrorBody>;
    const body = axiosErr.response?.data;
    const message = body?.message;

    if (typeof message === 'string' && message.trim()) {
      return message;
    }
    if (message && typeof message === 'object') {
      const first = message.messages?.find((item) => item?.message)?.message;
      if (first) {
        return first;
      }
      if (message.messageTypeName) {
        return message.messageTypeName;
      }
    }
    if (body?.title) {
      return body.title;
    }
    if (axiosErr.code === 'ERR_NETWORK') {
      return 'Network error. Please check your connection and try again.';
    }
    return axiosErr.message || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim()) {
    return error;
  }
  return fallback;
};

/**
 * Logs an error together with the operation that produced it, so failures are
 * always attributable instead of being dropped.
 */
export const logError = (context: string, error: unknown): void => {
  console.error(`[${context}]`, getErrorMessage(error), error);
};

/**
 * JSON.parse that never throws. Returns `fallback` for missing or malformed
 * input and reports the malformed payload instead of swallowing it.
 */
export const safeJsonParse = <T>(value: string | null | undefined, fallback: T, context = 'safeJsonParse'): T => {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }
  try {
    const parsed = JSON.parse(value) as T | null;
    return parsed === null ? fallback : parsed;
  } catch (error) {
    logError(context, error);
    return fallback;
  }
};
