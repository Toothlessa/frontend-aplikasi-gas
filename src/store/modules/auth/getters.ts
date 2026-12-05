import {
  GET_USER_ROLE_GETTER,
  GET_USER_TOKEN_GETTER,
  IS_ADMIN_GETTER,
  IS_USER_AUTHENTICATE_GETTER
} from "@/store/storeconstant";
import { RootState } from "@/store/types";
import { AuthState } from "@/types/Auth";
import { GetterTree } from "vuex";

const getters: GetterTree<AuthState, RootState> = {
    [GET_USER_TOKEN_GETTER]: (state) => {
    return state.authUser?.token;
  },

  [GET_USER_ROLE_GETTER]: (state) => {
    return state.authUser?.role ?? 'operator';
  },

  [IS_ADMIN_GETTER]: (state) => {
    return state.authUser?.role === 'admin';
  },

  [IS_USER_AUTHENTICATE_GETTER]: (state) => {
    return !!state.authUser?.token;
  },
}

export default getters;