import { TransactionApi } from "@/api/TranasactionApi";
import { DailySale, Transaction, TransactionWarning } from "@/types/Transaction";
import { errorHandler } from "@/utils/ErrorHandler";
import Validations from "@/utils/Validation";

const FALLBACK_MESSAGE = "unknown error, please contact your support";

const normalizeWarnings = (warnings: unknown): TransactionWarning[] => {
    if (!warnings) return [];

    if (Array.isArray(warnings)) {
        return warnings
            .map((warning) => {
                if (typeof warning === 'string') {
                    return { code: warning, message: warning };
                }
                const raw = warning as { code?: unknown; message?: unknown };
                const code = String(raw?.code ?? '');
                const message = String(raw?.message ?? raw?.code ?? '');
                return { code, message };
            })
            .filter((warning) => !!warning.message);
    }

    if (typeof warnings === 'object') {
        return Object.entries(warnings as Record<string, unknown>)
            .map(([code, message]) => ({
                code,
                message: typeof message === 'string' ? message : code,
            }))
            .filter((warning) => !!warning.message);
    }

    return [];
};

export const TransactionService = {
    async createOrUpdateTransaction(transaction: Transaction): Promise<TransactionWarning[]> {
        try {
            transaction.stock = -(transaction.quantity || 1);
            transaction.total = (transaction.amount || 0) * (transaction.quantity || 1);

            if (!transaction.payment_method) {
                transaction.payment_method = 'CASH';
            }

            if (transaction.payment_method === 'PARTIAL') {
                if (Number(transaction.paid_amount) >= transaction.total && transaction.total > 0) {
                    transaction.payment_method = 'CASH';
                    transaction.paid_amount = transaction.total;
                } else {
                    transaction.paid_amount = transaction.paid_amount !== null && transaction.paid_amount !== undefined
                        ? Number(transaction.paid_amount)
                        : 0;
                }
            } else {
                transaction.paid_amount = transaction.total;
            }

            const payload: Record<string, unknown> = { ...transaction };

            if (transaction.id) {
                delete payload.fulfillment_type;
            } else if (!payload.fulfillment_type) {
                payload.fulfillment_type = 'STANDARD';
            }

            const response = transaction.id
                ? await TransactionApi.updateTransaction(transaction.id, payload as unknown as Transaction)
                : await TransactionApi.createTransaction(payload as unknown as Transaction);

            return normalizeWarnings(response.data?.warnings);
        } catch (e) {
            throw errorHandler.parseError(e,
                Validations.getErrorMessageCodeFromTransaction,
                FALLBACK_MESSAGE
            );
        }
    },

    async voidTransaction(id: number, reason?: string | null): Promise<TransactionWarning[]> {
        try {
            const response = await TransactionApi.voidTransaction(id, { reason: reason ?? null });
            return normalizeWarnings(response.data?.warnings);
        } catch (e) {
            throw errorHandler.parseError(e,
                Validations.getErrorMessageCodeFromTransaction,
                FALLBACK_MESSAGE
            );
        }
    },

    async fetchTransactionByDate(date: Date): Promise<Transaction[]> {
        try {
            const response = await TransactionApi.fetchTransactionByDate(date);
            return response.data.data;
        } catch (error) {
            throw errorHandler.parseError(error,
                Validations.getErrorMessageCodeFromTransaction,
                FALLBACK_MESSAGE
            );
        }
    },

    async fetchOutstandingTransaction(): Promise<Transaction[]> {
        try {
            const response = await TransactionApi.fetchOutstandingTransaction();
            return response.data.data;
        } catch (error) {
            throw errorHandler.parseError(error,
                Validations.getErrorMessageCodeFromTransaction,
                FALLBACK_MESSAGE
            );
        }
    },

    async fetchLast30DaysSale(): Promise<DailySale[]> {
        try {
            const response = await TransactionApi.fetchLast30DaysSale();
            return response.data.data;
        } catch (error) {
            throw errorHandler.parseError(error,
                Validations.getErrorMessageCodeFromTransaction,
                FALLBACK_MESSAGE
            );
        }
    },
};