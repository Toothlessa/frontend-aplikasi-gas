// store/modules/masteritem/index.ts
import type { Module } from 'vuex';
import type { RootState } from '@/store/types'; // define this if you haven't

import actions from './actions';
import getters from './getters';
import mutations from './mutations';
import { AssetState } from '@/types';

const state = (): AssetState => ({
  assets: [],
  owners: [],
  activeOwners: [],
  assetDetails: [],
  loading: false,
  loadingOwner: false,
  loadingButtonCreate: false,
  loadingButtonUpdate: false,
  hasSaved: false,
  headerAsset: [],
  headerAssetDetail: [],
  headerOwner: [],
  selectedAsset: null,
});

const asset: Module<AssetState, RootState> = {
  namespaced: true,
  state,
  mutations,
  getters,
  actions,
};

export default asset;
