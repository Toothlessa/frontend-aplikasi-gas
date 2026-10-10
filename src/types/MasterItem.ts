export interface MasterItemState {
  mItems: MasterItem[];
  mItemsGasIsi: MasterItem[]; // Tambahkan ini
  mItemGas: MasterItem[];
  categories: CategoryItem[];
  loading: boolean;
  hasSaved: boolean;
  headers: Header[];
  headerscategory: HeaderCategory[];
}

export interface MasterItem {
  id: number;
  item_name: string;
  item_code: string;
  item_type: string | null | undefined;
  category_id: string | null | undefined;
  category_name: string;
  cost_of_goods_sold: number | string;
  selling_price: number | string;
  in_stock: boolean | string;
  active_flag: boolean | string;
}

export interface RawMasterItem {
  id: number | string;
  item_name: string;
  item_code: string;
  item_type: string | null | undefined;
  category_id: string | null | undefined;
  category_name: string;
  cost_of_goods_sold: number | string;
  selling_price: number | string;
  in_stock: string | string;
  active_flag: string | string;
}

export interface CategoryItem {
  id: number;
  name: string;
  prefix: string;
  active_flag: boolean | string;
  inactive_date: string;
}

export interface RawCategoryItem {
  id: number | string;
  name: string;
  prefix: string;
  active_flag: string;
  inactive_date: string;
}

export interface HeaderCategory<T = unknown> {
  title: string;
  key: string;
  value?: string | ((item: T) => unknown);
  align?: 'start' | 'center' | 'end';
  sortable?: boolean;
}


export interface Header<T = unknown> {
  title: string;
  key: string;
  value?: string | ((item: T) => unknown);
  align?: 'start' | 'center' | 'end';
  sortable?: boolean;
}

type MasterItemKey = keyof MasterItem;

export interface Field<TItem = unknown> {
  model: MasterItemKey;
  label: string;
  items?: TItem[];
  itemTitle?: keyof TItem | string;
  itemValue?: keyof TItem | string;
  onEnterSubmit?: boolean;
}

function formatPrice(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return `Rp${num.toFixed(0).replace(/\d(?=(\d{3})+$)/g, '$&.')}`;
}

export const headers: Header<MasterItem>[] = [
  { title: 'Item Name', align: 'start', key: 'item_name' },
  { title: 'Item Code', align: 'start', key: 'item_code' },
  { title: 'Item Type', align: 'start', key: 'item_type' },
  { title: 'Category', align: 'start', key: 'category_name' },
  {
    title: 'Cost of Goods',
    align: 'start',
    key: 'cost_of_goods_sold',
    value: (item: MasterItem) => formatPrice(item.cost_of_goods_sold),
  },
  {
    title: 'Selling Price',
    align: 'center',
    key: 'selling_price',
    value: (item: MasterItem) => formatPrice(item.selling_price),
  },
  { title: 'Stock', align: 'center', key: 'in_stock' },
  { title: 'Status', align: 'start', key: 'active_flag' },
  { title: 'Actions', key: 'actions', align: 'center', sortable: false },
];

export const headerscategory: HeaderCategory[] = [
  { title: 'Category Name', align: 'start', key: 'name' },
  { title: 'Prefix', align: 'center', key: 'prefix' },
  { title: 'Status', align: 'start', key: 'active_flag' },
  { title: 'Last Active', align: 'start', key: 'inactive_date' },
  { title: 'Actions', key: 'actions', align: 'center', sortable: false },
];
