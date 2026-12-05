import { UserService } from "@/services/UserService";
import { 
    CREATE_USER,
    LOAD_CURRENT_USER, 
    SET_DATA_CURRENT_USER, 
    SET_HASSAVED, 
    SET_LOADING_BUTTON_CREATE,
    SET_LOADING_BUTTON_UPDATE, 
    UPDATE_CURRENT_USER 
} from "@/store/storeconstant";
import { RootState } from "@/store/types";
import { CreateUserPayload, UserState } from "@/types/User";
import { ActionTree } from "vuex";

const actions: ActionTree<UserState, RootState> = {

    async [CREATE_USER]({ commit }, payload: CreateUserPayload){
        commit(SET_LOADING_BUTTON_CREATE, true);
        try{
            await UserService.createUser(payload);
            commit(SET_HASSAVED, true);
            setTimeout(() => {
                commit(SET_HASSAVED, false);
            }, 2000);
        }catch(e){
            console.error('Failed to create user');
            throw e;
        }finally{
            commit(SET_LOADING_BUTTON_CREATE, false);
        }
    },

    async [UPDATE_CURRENT_USER]({ commit }, payload){
        commit(SET_LOADING_BUTTON_UPDATE, true);
        try{
            await UserService.updateUser(payload);

            commit(SET_HASSAVED, true);
            setTimeout(() => {
                commit(SET_HASSAVED)
            }, 2000);
        }catch(e){
            console.error('Failed to update current user');
            throw e;
        }finally{
            commit(SET_LOADING_BUTTON_UPDATE, false);
        }
    },

    async [LOAD_CURRENT_USER]({ commit }){
        try{
            const data = await UserService.fetchDataUser();
            commit(SET_DATA_CURRENT_USER, data);
        }catch(e){
            console.error('Failed to load current user');
            throw e;
        }
    },
}

export default actions;