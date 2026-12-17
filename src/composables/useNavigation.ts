import { computed, ref } from "vue";
import { useGlobal } from "./useGlobal";
import { IS_ADMIN_GETTER } from "@/store/storeconstant";

export function useNavigation() {

  const {
    router,
    store,
    theme,

    search,
  } = useGlobal();

  /* ----------------------------------------------------*
   * CONSTANTS                                           *
   * ----------------------------------------------------*/
  // UI state
  const DialogLogout = ref<boolean>(false);

  const isDarkTheme = ref<boolean>(theme.global.current.value.dark);
  const savedTheme = localStorage.getItem('theme');
  const isAdmin = computed(() => store.getters[`auth/${IS_ADMIN_GETTER}`]);

  //const rail = ref(false);
  const drawer = ref<boolean>(false);

  type DrawerLocation = "left" | "right" | "start" | "end" | "top" | "bottom";
  const savedLocation = localStorage.getItem('drawerLocation') as DrawerLocation | null;
  const drawerLocation = ref<DrawerLocation>(savedLocation ?? "left");

  /* ----------------------------------------------------*
   * LOCAL FUNCTIONS                                     *
   * ----------------------------------------------------*/
  const pages = [

    { icon: 'mdi-basket-fill', text: 'Stock', to: '/stock' },
    //{ icon: 'mdi-gas-cylinder', text: 'Titip Tabung', to: '/titip-tabung' },
    //{ icon: 'mdi-cash', text: 'Debt', to: '/debt' },
    //{ icon: 'mdi-cash-multiple', text: 'Receivable', to: '/receivable' },
    { icon: 'mdi-account-group', text: 'User', to: '/users' },
  ];

  // const pages = computed(() => {
  //   const items = [
  //     { icon: 'mdi-account-group', text: 'User', to: '/users' },
  //   ];

  //   if (isAdmin.value) {
  //     items.unshift({ icon: 'mdi-basket-fill', text: 'Stock', to: '/stock' });
  //   }

  //   return items;
  // });

  const transactionPageChild = [
    ['mdi-file-document-outline', 'Transactions', '/transaction'],
    ['mdi-receipt-clock-outline', 'Titip Tabung', '/titip-tabung'],
    ['mdi-truck-delivery-outline', 'Pengiriman', '/pengiriman'],
    ['mdi-invoice', 'Invoices', '/receivable'],
  ];

  const masterPageChild = computed(() => {
    const items = [
      ['mdi-car', 'Asset', '/asset'],
      ['mdi-account-tie', 'Customer', '/customer'],
      ['mdi-package-variant', 'Item', '/masteritem'],
    ];

    if (isAdmin.value) {
      items.push(['mdi-credit-card-settings-outline', 'Metode Pembayaran', '/payment-methods']);
    }

    return items;
  });

  const toggleDrawerLocation = () => {
    drawerLocation.value = drawerLocation.value === 'left' ? 'right' : 'left';
    localStorage.setItem('drawerLocation', drawerLocation.value);
  };

  const appBarStyles = computed(() => {
    return {
      borderRadius: '24px',
      top: '12px',
    };
  });

  // const logout = () => store.dispatch(`auth/${LOGOUT_ACTION}`);

  // ================================================================
  // 📌 RETURN EXPORT
  // ================================================================
  return {
    DialogLogout,

    theme,
    isDarkTheme,
    savedTheme,

    pages,
    transactionPageChild,
    masterPageChild,

    router,
    store,

    search,
    drawer,
    //rail,
    drawerLocation,

    appBarStyles,

    toggleDrawerLocation,
    // logout,
  };

}
