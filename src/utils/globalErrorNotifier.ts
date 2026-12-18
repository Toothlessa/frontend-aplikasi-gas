import { reactive } from 'vue';

interface AxiosErrorLike {
    status?: number;
    retryAfter?: unknown;
    response?: {
        status?: number;
        data?: {
            message?: unknown;
            retry_after?: unknown;
        };
        headers?: Record<string, unknown>;
    };
}

const RATE_LIMIT_COOLDOWN_MS = 3000;
const DEFAULT_RETRY_AFTER_SECONDS = 60;

export const RATE_LIMIT_STORAGE_KEY = 'rate_limit_error';
export const DEFAULT_RATE_LIMIT_MESSAGE =
    'Terlalu banyak permintaan. Silakan tunggu beberapa saat sebelum mencoba lagi.';

export interface RateLimitPayload {
    message: string;
    retryAfter: number;
    timestamp: number;
}

export const globalErrorState = reactive({
    show: false,
    messages: [] as string[],
});

let lastRateLimitNotifiedAt = 0;

const toPositiveInteger = (value: unknown): number | null => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return null;
    }

    return Math.ceil(parsed);
};

export function isRateLimitError(error: unknown): boolean {
    const candidate = error as AxiosErrorLike | null;

    return candidate?.response?.status === 429 || candidate?.status === 429;
}

export function extractRetryAfter(error: unknown): number {
    const candidate = error as AxiosErrorLike | null;
    const response = candidate?.response;
    const headerValue = response?.headers?.['retry-after'] ?? response?.headers?.['Retry-After'];
    const retryAfter = toPositiveInteger(
        candidate?.retryAfter ?? response?.data?.retry_after ?? headerValue
    );

    return retryAfter ?? DEFAULT_RETRY_AFTER_SECONDS;
}

export function buildRateLimitMessage(error: unknown): string {
    const responseMessage = (error as AxiosErrorLike | null)?.response?.data?.message;

    if (typeof responseMessage === 'string' && responseMessage.trim() !== '') {
        return responseMessage.trim();
    }

    const retryAfter = extractRetryAfter(error);

    return `Terlalu banyak permintaan. Silakan tunggu ${retryAfter} detik sebelum mencoba lagi.`;
}

export function createRateLimitPayload(error: unknown): RateLimitPayload {
    const responseMessage = (error as AxiosErrorLike | null)?.response?.data?.message;
    const message =
        typeof responseMessage === 'string' && responseMessage.trim() !== ''
            ? responseMessage.trim()
            : buildRateLimitMessage(error);

    return {
        message,
        retryAfter: extractRetryAfter(error),
        timestamp: Date.now(),
    };
}

export function storeRateLimitPayload(error: unknown): RateLimitPayload {
    const payload = createRateLimitPayload(error);

    try {
        sessionStorage.setItem(RATE_LIMIT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
        return payload;
    }

    return payload;
}

export function readRateLimitPayload(): RateLimitPayload {
    const fallback: RateLimitPayload = {
        message: DEFAULT_RATE_LIMIT_MESSAGE,
        retryAfter: DEFAULT_RETRY_AFTER_SECONDS,
        timestamp: Date.now(),
    };

    try {
        const rawValue = sessionStorage.getItem(RATE_LIMIT_STORAGE_KEY);
        if (!rawValue) {
            return fallback;
        }

        const parsed = JSON.parse(rawValue) as Partial<RateLimitPayload>;
        const retryAfter = toPositiveInteger(parsed.retryAfter);
        const timestamp = Number(parsed.timestamp);

        return {
            message:
                typeof parsed.message === 'string' && parsed.message.trim() !== ''
                    ? parsed.message.trim()
                    : fallback.message,
            retryAfter: retryAfter ?? fallback.retryAfter,
            timestamp: Number.isFinite(timestamp) ? timestamp : fallback.timestamp,
        };
    } catch {
        return fallback;
    }
}

export function clearRateLimitPayload(): void {
    try {
        sessionStorage.removeItem(RATE_LIMIT_STORAGE_KEY);
    } catch {
        return;
    }
}

export function markRateLimitError<T>(target: T, error: unknown): T {
    if (target !== null && typeof target === 'object' && isRateLimitError(error)) {
        Object.assign(target, {
            status: 429,
            retryAfter: extractRetryAfter(error),
        });
    }

    return target;
}

export function notifyRateLimit(error: unknown): boolean {
    if (!isRateLimitError(error)) {
        return false;
    }

    markRateLimitError(error, error);
    const now = Date.now();

    if (now - lastRateLimitNotifiedAt < RATE_LIMIT_COOLDOWN_MS) {
        return true;
    }

    lastRateLimitNotifiedAt = now;
    globalErrorState.messages = [buildRateLimitMessage(error)];
    globalErrorState.show = true;
    return true;
}
