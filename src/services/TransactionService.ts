import { TransactionApi } from "@/api/TranasactionApi";
import { DailySale, Transaction } from "@/types/Transaction";
import { errorHandler } from "@/utils/ErrorHandler";
import Validations from "@/utils/Validation";

const FALLBACK_MESSAGE = "unknown error, please contact your support";

export const TransactionService = {
    async createOrUpdateTransaction(transaction: Transaction): Promise<void> {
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

            transaction.id
                ? await TransactionApi.updateTransaction(transaction.id, transaction)
                : await TransactionApi.createTransaction(transaction);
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