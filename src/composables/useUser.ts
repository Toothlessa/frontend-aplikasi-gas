import { ref, reactive, computed } from "vue";
import store from "@/store/store";
import { CREATE_USER, LOAD_CURRENT_USER, UPDATE_CURRENT_USER } from "@/store/storeconstant";
import { CreateUserPayload, User } from "@/types";

export function useUser() {

  /* -----------------------------------------------------*
   * STATE - VARIABLE                                     *
   * ---------------------------------------------------- */

  const isEditing = ref(false);
  const userData = reactive<Partial<User>>({});
  const createUserForm = reactive<CreateUserPayload>({
    username: '',
    email: '',
    password: '',
    role: 'operator',
  });

  /* -----------------------------------------------------*
  * STATE - COMPUTED                                     *
  * ---------------------------------------------------- */
  const hasSaved = computed(() => store.state.user.hasSaved);
  const loadingButtonCreate = computed(() => store.state.user.loadingButtonCreate);
  const loadingButtonUpdate = computed(() => store.state.user.loadingButtonUpdate);
  const user = computed(() => store.state.user.currentUser);

  /* -----------------------------------------------------*
  * ACTIONS                                              *
  * ---------------------------------------------------- */
  const loadUser = () => store.dispatch(`user/${LOAD_CURRENT_USER}`);
  const updateUser = () => store.dispatch(`user/${UPDATE_CURRENT_USER}`, userData);
  const createUser = () => store.dispatch(`user/${CREATE_USER}`, createUserForm);

  const resetCreateUserForm = () => {
    createUserForm.username = '';
    createUserForm.email = '';
    createUserForm.password = '';
    createUserForm.role = 'operator';
  };

  /* -----------------------------------------------------*
  * RETURN EXPORT                                         *
  * ------------------------------------------------------*/

  return {
    // State
    hasSaved,
    loadingButtonCreate,
    loadingButtonUpdate,
    isEditing,
    userData,
    createUserForm,

    // Computed
    user,

    // Actions
    loadUser,
    updateUser,
    createUser,
    resetCreateUserForm,
  };
}
