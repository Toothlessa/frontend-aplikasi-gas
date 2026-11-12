import { MasterItem } from "@/types";
import AxiosInstance from "./AxiosInstance";

export const MasterItemApi = {
    create: (data: MasterItem) => AxiosInstance.post('/masteritems', data),
    update: (id: number, data: MasterItem) => AxiosInstance.put(`/masteritems/${id}`, data),

    getAll: () => AxiosInstance.get('/masteritems/all'),
    getMItemGasIsi: () => AxiosInstance.get('/masteritems/itemGasIsi'),
    getMItemGas: () => AxiosInstance.get('/masteritems/itemGas'),
    fetchItemByType: (itemType: string) => AxiosInstance.get(`masteritems/itemtype/${itemType}`),
    deactive: (id: number) => AxiosInstance.patch(`/masteritems/${id}/inactive`),
}
