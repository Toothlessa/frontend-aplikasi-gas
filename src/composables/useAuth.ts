import {
  GET_USER_ROLE_GETTER,
  IS_ADMIN_GETTER,
  LOGIN_ACTION,
  LOGOUT_ACTION
} from "@/store/storeconstant";
import { InitialLoginForm } from "@/types/Auth";
import { computed, reactive, ref } from "vue";
import { useStore } from "vuex";

export function useAuth() {
  /* ----------------------------------------------------*
   * CONSTANTS                                           *
   * ----------------------------------------------------*/
  const store = useStore();
  const step = ref(1);

  const loginForm = reactive<InitialLoginForm>({
    email: '',
    password: '',
  });

  /* -----------------------------------------------------*
   * COMPUTED PROPERTIES                                  *
   * ---------------------------------------------------- */
  const loading = computed(() => store.state.auth.loading);
  const loadingButtonCreate = computed(() => store.state.auth.loadingButtonCreate);
  const role = computed(() => store.getters[`auth/${GET_USER_ROLE_GETTER}`]);
  const isAdmin = computed(() => store.getters[`auth/${IS_ADMIN_GETTER}`]);

  /* -----------------------------------------------------*
   * VUEX API's                                           *
   * ---------------------------------------------------- */
  const login = () => store.dispatch(`auth/${LOGIN_ACTION}`, loginForm);
  const logout = () => store.dispatch(`auth/${LOGOUT_ACTION}`);

  /* ----------------------------------------------------
   * RETURN
   * ---------------------------------------------------- */
  return {
    // state
    step,
    // computed
    loading,
    loadingButtonCreate,
    role,
    isAdmin,

    // forms
    loginForm,

    // methods
    login,
    logout,
  };
}
