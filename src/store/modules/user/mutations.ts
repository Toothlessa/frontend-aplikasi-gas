import { 
    SET_DATA_CURRENT_USER, 
    SET_HASSAVED, 
    SET_LOADING_BUTTON_CREATE,
    SET_LOADING_BUTTON_UPDATE 
} from "@/store/storeconstant";
import { User, UserState } from "@/types/User";
import { MutationTree } from "vuex";

const mutations: MutationTree<UserState> = {
    [SET_DATA_CURRENT_USER](state, payload: User){
        state.currentUser = payload;
    },
    [SET_LOADING_BUTTON_CREATE](state, loadingButtonCreate: boolean){
        state.loadingButtonCreate = loadingButtonCreate;
    },
    [SET_LOADING_BUTTON_UPDATE](state, loadingButtonUpdate: boolean){
        state.loadingButtonUpdate = loadingButtonUpdate;
    },
    [SET_HASSAVED](state, value: boolean) {
        state.hasSaved = value;
    },
};

export default mutations;