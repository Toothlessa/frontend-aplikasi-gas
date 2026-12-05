import { CreateUserPayload, User } from "@/types";
import AxiosInstance from "./AxiosInstance";

export const UserApi = {
    updateUser: (data: User) => AxiosInstance.patch(`users/current`, data),
    fetchCurrentUser: () => AxiosInstance.get(`users/current`),
    createUser: (data: CreateUserPayload) => AxiosInstance.post(`users`, data),
}