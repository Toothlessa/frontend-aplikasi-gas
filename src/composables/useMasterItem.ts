import { computed, reactive, ref } from "vue";
import { useStore } from "vuex";
import {
    CREATE_ITEM,
    DEACTIVATE_ITEM,
    LOAD_CATEGORY_ITEM,
    LOAD_MASTER_ITEM,
    LOAD_MASTER_ITEM_BY_TYPE,
    LOAD_MITEM_GAS,
    LOAD_MITEM_GASISI,
    // SET_HASSAVED,
} from "@/store/storeconstant";
import { CategoryItem, Field, MasterItem } from "@/types";
import { useCategoryItem } from "./useCategoryItem";
import { useOwner } from "./useOwner";

export function useMasterItem() {
    const store = useStore();
    const { categories } = useCategoryItem();
    const { assetOwners, loadOwners } = useOwner();

    /* -----------------------------------------------------*
     * CONSTANT - COMPONENTS                                *
     * ---------------------------------------------------- */
    const dialogDeactivate = ref<boolean>(false);
    const dialogDeactivateCategory = ref<boolean>(false);

    const search = ref<string>("");
    const itemType = [{ name: "ASSET" }, { name: "ITEM" }];

    const editedIndex = ref<number>(-1);
    const editedItem = reactive<Partial<MasterItem>>({});
    const selectedCategory = ref<Partial<CategoryItem>>({});

    const allFields = computed<Field[]>(() => [
        {
            model: "owner_id",
            label: "Owner",
            items: assetOwners.value,
            itemTitle: "name",
            itemValue: "id",
        },
        {
            model: "item_type",
            label: "Item Type",
            items: itemType.map((it) => it.name),
        },
        {
            model: "category_id",
            label: "Category",
            items: categories.value,
            itemTitle: "name",
            itemValue: "id",
        },
        {
            model: "cost_of_goods_sold",
            label: "Cost of Goods",
        },
        {
            model: "selling_price",
            label: "Selling Price",
            onEnterSubmit: true,
        },
    ]);

    /* -----------------------------------------------------*
     * COMPUTED - LOCAL FUNCTION                            *
     * ---------------------------------------------------- */
    const defaultItem: Partial<MasterItem> = {
        id: 0,
        owner_id: null,
        owner_name: "",
        item_name: "",
        item_code: "",
        item_type: null,
        category_id: null,
        category_name: "",
        cost_of_goods_sold: "",
        selling_price: "",
        in_stock: false,
        active_flag: false,
    };

    const onUpdateCategory = (item: CategoryItem) => {
        selectedCategory.value = { ...item };
    };

    /* ======================================================*
     * COMPUTED — STORE STATE                                *
     * ======================================================*/
    const loading = computed<boolean>(() => store.state.masteritem.loading);
    // const hasSaved = computed<boolean>({
    //     get: () => store.state.masteritem.hasSaved,
    //     set: (val: boolean) =>
    //         store.commit(`masteritem/${SET_HASSAVED}`, val),
    // });
    const hasSaved = computed(() => store.state.masteritem.hasSaved);

    /* ======================================================*
     * COMPUTED — STORE DATA                                 *
     * ======================================================*/
    const mItems = computed<MasterItem[]>(() => store.state.masteritem.mItems);

    /* ======================================================*
     * ACTIONS — STORE DISPATCH                              *
     * ======================================================*/
    const createItem = () =>
        store.dispatch(`masteritem/${CREATE_ITEM}`, editedItem);

    const loadMasterItem = () =>
        store.dispatch(`masteritem/${LOAD_MASTER_ITEM}`);

    const loadMasterItemByType = (itemType: string) =>
        store.dispatch(`masteritem/${LOAD_MASTER_ITEM_BY_TYPE}`, itemType);

    const loadMitemGas = () =>
      store.dispatch(`masteritem/${LOAD_MITEM_GAS}`);

    const loadCategories = () =>
          store.dispatch(`masteritem/${LOAD_CATEGORY_ITEM}`);

    const loadMitemGasIsi = () =>
        store.dispatch(`masteritem/${LOAD_MITEM_GASISI}`);
    // Getter reactive dari Vuex Store
    const mItemsGasIsi = computed(
      () => store.getters['masteritem/getMItemsGasIsi']
  );

  // const mItemsGas = computed(
  //   () => store.getters['masteritem/getMitemGas']
  // );

    const deactiveItem = () =>
          store.dispatch(`masteritem/${DEACTIVATE_ITEM}`, editedItem.id);

    /* ======================================================*
     * EXPORT                                                *
     * ======================================================*/
    return {
        store,

        // dialog
        dialogDeactivate,
        dialogDeactivateCategory,

        // state
        search,
        itemType,
        editedIndex,
        editedItem,
        defaultItem,
        selectedCategory,

        // computed
        allFields,
        mItems,
        loading,
        hasSaved,

        // actions
        createItem,
        loadMasterItem,
        loadMasterItemByType,
        loadMitemGasIsi,
        loadMitemGas,
        //mItemsGas,
        mItemsGasIsi,
        loadCategories,
        loadOwners,
        assetOwners,
        deactiveItem,
        // createCategory,

        // handlers
        onUpdateCategory,
    };
}
