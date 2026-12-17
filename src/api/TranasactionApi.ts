import { Transaction } from "@/types/Transaction";
import AxiosInstance from "./AxiosInstance";

export const TransactionApi = {
    createTransaction: (data: Transaction) => AxiosInstance.post(`/transactions`, data),
    updateTransaction: (id: number, data: Transaction) => AxiosInstance.patch(`transactions/${id}`, data),
    voidTransaction: (id: number, data?: { reason?: string | null }) => AxiosInstance.post(`transactions/${id}/void`, data ?? {}),
    fetchTransactionByDate: (date: Date) => AxiosInstance.get(`transactions/date/${date}`),
    //
    fetchOutstandingTransaction: () => AxiosInstance.get(`transactions/outstanding`),
    fetchLast30DaysSale: () => AxiosInstance.get(`transactions/chart/daily-sale`),

};