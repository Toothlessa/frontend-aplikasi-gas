import { AuthService } from "@/services/AuthService";
import {    
    AUTH_ACTION, 
    AUTO_LOGIN_ACTION, 
    AUTO_LOGOUT_ACTION, 
    LOGIN_ACTION, 
    LOGOUT_ACTION, 
    SET_AUTO_LOGOUT_MUTATION, 
    SET_LOADING,
    SET_USER_TOKEN_DATA_MUTATION
    } from "@/store/storeconstant";
import { RootState } from "@/store/types";
import { AuthState } from "@/types/Auth";
import { ActionTree } from "vuex";

const actions: ActionTree<AuthState, RootState> = {

    async [LOGIN_ACTION](context, payload,) {
        return context.dispatch(AUTH_ACTION, {
            ...payload,
            service: AuthService.login(payload)
        });
    },

    [AUTO_LOGIN_ACTION](context) {
        const userData = localStorage.getItem("userData");
        if (!userData) return;

        const parsed = JSON.parse(userData);
        const expirationDate = Number(localStorage.getItem("expirationDate"));
        const now = new Date().getTime();
        const remainingTime = expirationDate - now;

        if (remainingTime < 1000) {
            context.dispatch(AUTO_LOGOUT_ACTION);
            return;
        }

        context.commit(SET_USER_TOKEN_DATA_MUTATION, {
            ...parsed,
            role: parsed.role ?? 'operator',
            expirationDate
        });
    },

  async [LOGOUT_ACTION]({ commit }) {
    commit(SET_LOADING, true);
    try {
        const userData = localStorage.getItem('userData');

        if (userData !== null) {
            await AuthService.logout();
        }

        localStorage.removeItem('userData');
        commit(SET_USER_TOKEN_DATA_MUTATION, null);

    } catch (e) {
        console.error('Failed to logout');
        throw e;
    } finally {
        commit(SET_LOADING, false);
    }
  },

   async [AUTO_LOGOUT_ACTION](context) {
          localStorage.removeItem('userData');
          context.commit(SET_AUTO_LOGOUT_MUTATION);
    },

    async [AUTH_ACTION]({ commit }, { service }) {
        commit(SET_LOADING, true);

        try {
            const response = await service;

            // Prioritaskan token_expires_at (ISO-8601), fallback ke expiresIn (hari)
            const tokenExpiry = response.token_expires_at
                ? new Date(response.token_expires_at).getTime()
                : NaN;
            const expiresInMs = Number(response.expiresIn) * 24 * 60 * 60 * 1000;
            const expirationDate = Number.isFinite(tokenExpiry)
                ? tokenExpiry
                : new Date().getTime() + (Number.isFinite(expiresInMs) ? expiresInMs : 0);

            // Simpan ke localStorage
            localStorage.setItem('userData', JSON.stringify(response));
            localStorage.setItem('expirationDate', expirationDate.toString());

            // Commit ke Vuex
            commit(SET_USER_TOKEN_DATA_MUTATION, {
            ...response,
            expirationDate
            });

        } catch (e) {
            console.error('Authentication failed');
            throw e;
        } finally {
            commit(SET_LOADING, false);
        }
    },

}

export default actions;
