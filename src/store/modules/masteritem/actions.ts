import {
  LOAD_MASTER_ITEM,
  LOAD_CATEGORY_ITEM,
  CREATE_ITEM,
  CREATE_CATEGORY_ITEM,
  SET_DATA_MITEM,
  SET_LOADING,
  SET_HASSAVED,
  SET_DATA_CATEGORY,
  DEACTIVATE_ITEM,
  DEACTIVATE_ITEM_CATEGORY,
  LOAD_MASTER_ITEM_BY_TYPE,
  SET_DATA_MITEM_BY_TYPE,
  LOAD_MITEM_GASISI,
  SET_DATA_MITEM_GASISI,
  LOAD_MITEM_GAS,
  SET_DATA_MITEM_GAS,
} from '@/store/storeconstant';
import { ActionTree } from 'vuex';
import { MasterItemState } from '@/types/MasterItem';
import { RootState } from '@/store/types';
import { MasterItemService } from '@/services/MasterItemService';
import { CategoryItemService } from '@/services/CategoryItemService';

const actions: ActionTree<MasterItemState, RootState> = {

  async [CREATE_ITEM]({ commit, dispatch }, masteritem) {
    try {

      await MasterItemService.createOrUpdate(masteritem);
      await dispatch(LOAD_MASTER_ITEM);

      commit(SET_HASSAVED, true);
      setTimeout(() => {
        commit(SET_HASSAVED, false)
      }, 2000);
    } catch (e) {
      console.error('Failed to create master item : ', e);
      throw e;
    }
  },

  async [LOAD_MASTER_ITEM]({ commit }) {

    commit(SET_LOADING, true);
    try {

      const data = await MasterItemService.fetchData();
      commit(SET_DATA_MITEM, data);
    } catch (e) {
      console.error('Failed to load master item data');
      throw e;
    } finally {
      commit(SET_LOADING, false);
    }
  },

  async [LOAD_MASTER_ITEM_BY_TYPE]({ commit }, itemType: string) {
    try {
      const data = await MasterItemService.fetchItemByType(itemType);
      commit(SET_DATA_MITEM_BY_TYPE, data);
    } catch (e) {
      console.error('failed to load data masteritem by item type');
      throw e;
    }
  },

  async [LOAD_MITEM_GASISI]({ commit }) {
    try {
      const data = await MasterItemService.fetchItemGasIsi();
      commit(SET_DATA_MITEM_GASISI, data);
      return data;
    } catch (e) {
      console.error('failed to load data masteritem gas isi');
      throw e;
    }
  },

  async [LOAD_MITEM_GAS]({ commit }) {
    try {
      const data = await MasterItemService.fetchItemGas();
      commit(SET_DATA_MITEM_GAS, data);
      return data;
    } catch (e) {
      console.error('failed to load data masteritem gas');
      throw e;
    }
  },

  async [DEACTIVATE_ITEM]({ commit, dispatch }, id: number) {

    commit(SET_LOADING, true);
    try {
      await MasterItemService.deactive(id);
      dispatch(LOAD_MASTER_ITEM);
      commit(SET_HASSAVED, true);
      setTimeout(() => {
        commit(SET_HASSAVED, false);
      }, 2000);

    } catch (e) {
      console.error('Failed to deactive the item', e);
      throw e;
    }
  },

  async [CREATE_CATEGORY_ITEM]({ commit, dispatch }, categoryItem) {
    try {
      await CategoryItemService.createOrUpdate(categoryItem);
      dispatch(LOAD_CATEGORY_ITEM);
      commit(SET_HASSAVED, true);
      setTimeout(() => {
        commit(SET_HASSAVED, true)
      }, 2000);

    } catch (e) {
      console.error('Failed to create the customer', e);
      throw e;
    }
  },

  async [LOAD_CATEGORY_ITEM]({ commit }) {

    commit(SET_LOADING, true);
    try {

      const data = await CategoryItemService.fetchData();
      commit(SET_DATA_CATEGORY, data);
    } catch (e) {
      console.error('Failed to load category item data');
      throw e;
    } finally {
      commit(SET_LOADING, false);
    }
  },

  async [DEACTIVATE_ITEM_CATEGORY]({ commit, dispatch }, id: number) {
    try {

      await CategoryItemService.deactive(id);
      dispatch(LOAD_CATEGORY_ITEM);
      commit(SET_HASSAVED, true);
      setTimeout(() => {
        commit(SET_HASSAVED, true);
      });
    } catch (e) {
      console.error('Failed to deactive the master item', e);
      throw e;
    }
  }

};

export default actions;
