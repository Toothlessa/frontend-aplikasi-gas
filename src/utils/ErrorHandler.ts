import { buildRateLimitMessage, markRateLimitError } from '@/utils/globalErrorNotifier';

type ErrorMessageMapper = (message: string) => string;

export class errorHandler {

  /* ======================================================*
  * ERROR GENERAL                                         *
  * =======================================================*/
  static parseError(
    error: unknown,
    mapMessage: ErrorMessageMapper,
    fallbackMessage?: string,
  ): string[] {
    const defaultFallback = fallbackMessage ?? "Unknown Error";

    const axiosError = error as {
      response?: {
        status?: number;
        data?: {
          errors?: Record<string, string[]>;
          message?: string;
          error?: string;
        };
      };
    };

    const data = axiosError.response?.data;

    if (axiosError.response?.status === 429) {
      return markRateLimitError([buildRateLimitMessage(error)], error);
    }

    // 0️⃣ akses ditolak karena role tidak cukup
    if (axiosError.response?.status === 403) {
      return ["Anda tidak memiliki izin untuk melakukan tindakan ini"];
    }

    // 1️⃣ validation errors
    if (data?.errors) {
      return Object.values(data.errors)
        .filter(Array.isArray)
        .map(messages => mapMessage(messages[0]));
    }

    // 2️⃣ single error code (CUSTOMER_NAME_EXISTS)
    if (typeof data?.error === "string") {
      return [mapMessage(data.error)];
    }

    // 3️⃣ generic message
    if (typeof data?.message === "string") {
      return [mapMessage(data.message)];
    }

    return [defaultFallback];
  }


}
