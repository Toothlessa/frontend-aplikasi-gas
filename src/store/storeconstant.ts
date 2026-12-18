/*-----------------------------------------------------*
 * GLOBAL STORECONSTANT                                *
 * ----------------------------------------------------*/
/*mutations*/
export const SET_LOADING = '[mutations] set loading data succesfully load for tables'
export const SET_LOADING_ONE = '[mutations] set loading data one succesfully load for tables'
export const SET_LOADING_BUTTON_CREATE = '[mutations] set loading button for create'
export const SET_LOADING_BUTTON_UPDATE = '[mutations] set loading button for update'
export const SET_ERROR = '[mutations] set error'
export const SET_SUCCESS_MESSAGE = '[mutations] set success message'
export const SET_HASSAVED = '[mutations] set has saved data'

/*-----------------------------------------------------*
 * AUTHENTICATION                                      *
 * ----------------------------------------------------*/
/* actions */
export const LOGIN_ACTION = '[actions] login user'
export const AUTH_ACTION = '[actions] do login user auth'
export const AUTO_LOGIN_ACTION = '[actions] auto login'
export const LOGOUT_ACTION = '[actions] do logout actions'
export const AUTO_LOGOUT_ACTION = '[actions] auto logout'
/* getters */
export const GET_USER_TOKEN_GETTER = '[getters] get user data token'
export const GET_USER_ROLE_GETTER = '[getters] get user role'
export const IS_ADMIN_GETTER = '[getters] check user is admin'
export const IS_USER_AUTHENTICATE_GETTER = '[getters] check user have token'
/* mutations */
export const SET_USER_TOKEN_DATA_MUTATION = '[mutations] set user data token'
export const SET_AUTO_LOGOUT_MUTATION = '[mutations] set autlogout true'

/*-----------------------------------------------------*
* MASTER ITEM                                          *
* ---------------------------------------------------- */
/* actions */
export const CREATE_ITEM = '[actions] create master item'
export const CREATE_CATEGORY_ITEM = '[actions] create category item'
export const LOAD_MASTER_ITEM = '[actions] load master item data'
export const LOAD_MASTER_ITEM_BY_TYPE = '[actions] load master item data by item type'
export const LOAD_CATEGORY_ITEM = '[actions] load category item data'
export const LOAD_MITEM_GASISI = '[actions] load master item for gas isi only'
export const LOAD_MITEM_GAS = '[actions] load master item for gas'
export const DEACTIVATE_ITEM = '[actions] deactivate item data'
export const DEACTIVATE_ITEM_CATEGORY = '[actions] deactivate item category data'
/* getters */
/* mutations */
export const SET_DATA_MITEM = '[mutations] set master item data'
export const SET_DATA_MITEM_BY_TYPE = '[mutations] set master item data by item type'
export const SET_DATA_CATEGORY = '[mutations] set category item data'
export const SET_DATA_MITEM_GASISI = '[mutations] set data for master item gas isi only'
export const SET_DATA_MITEM_GAS = '[mutations] set data for master item gas'
/*-----------------------------------------------------*
 * CUSTOMER                                            *
 * ----------------------------------------------------*/
/* actions */
export const CREATE_CUSTOMER = '[actions] create customer'
export const UPDATE_CUSTOMER = '[actions] update customer'
export const LOAD_CUSTOMER_DATA = '[actions] load data customers'
export const LOAD_TOP_CUSTOMER_TRANSACTION = '[actions] load top 10 customer data'
export const DEACTIVATE_CUSTOMER = '[actions] deactivate customer'
export const UPLOAD_CUSTOMER = '[actions] upload customer data'
/* getters */
/* mutations */
export const SET_DATA_CUSTOMER = '[mutations] set all data customers'
export const SET_DATA_TOP_CUSTOMER = '[mutations] set data top 10 customer transactions'

/*-----------------------------------------------------*
 * ASSET                                               *
 *-----------------------------------------------------*/
/* actions */
export const CREATE_ASSET = '[actions] create asset'
export const UPDATE_ASSET = '[actions] update asset'
export const LOAD_ASSET = '[actions] load data asset'
export const DEACTIVE_ASSET = '[actions] deactivate asset'
export const CREATE_OWNER = '[actions] create owner'
export const LOAD_OWNER = '[actions] load owner'
export const LOAD_ACTIVE_OWNER = '[actions] load active owner'
export const DEACTIVE_OWNER = '[actions] deactivate owner'
export const LOAD_ASSET_DETAILS_BY_SUMMARY = '[actions] load asset details by summary'
/* getters */
/* mutations */
export const SET_DATA_ASSET = '[mutations] set all data asset'
export const SET_DATA_OWNER = '[mutations] set data owner'
export const SET_DATA_ACTIVE_OWNER = '[mutations] set data active owner'
export const SET_DATA_ASSET_DETAIL = '[mutations] set data asset detail'
export const RESET_DETAIL_ASSET = '[mutations] reset detail asset'

/*-----------------------------------------------------*
 * STOCK                                               *
 * ----------------------------------------------------*/
/* actions */
export const CREATE_STOCK = '[actions] create stock'
export const LOAD_STOCK = '[actions] load data stock'
export const LOAD_DETAIL_STOCK = '[actions] load data detail stock'
export const LOAD_DISPLAY_STOCK = '[actions] load data for display stock in dashboard'
export const UPDATE_STOCK = '[actions] update data stock'
export const CREATE_ADJUSTMENT = '[actions] create stock adjustment'
/* mutations */
export const SET_LOADING_DETAIL_STOCK = '[mutations] set loading for detail stock'
export const SET_DATA_STOCK = '[mutations] set all data stock'
export const SET_DETAIL_DATA_STOCK = '[mutations] set all detail data stock'
export const SET_DATA_DISPLAY_STOCK = '[mutations] set data for displaying stock'
export const RESET_DETAIL_STOCK = '[mutations] reset detail stock'

/*-----------------------------------------------------*
 * TRANSACTION                                         *
 * ----------------------------------------------------*/
/* actions */
export const CREATE_TRANSACTION = '[actions] create data transaction'
export const VOID_TRANSACTION = '[actions] void data transaction'
export const SET_LAST_WARNINGS = '[mutations] set last transaction warnings'
export const LOAD_TRANSACTION_BY_DATE = '[actions] load data transaction with parameter date'
export const LOAD_OUTSTANDING_TRANSACTION = '[actions] load outstanding transaction data'
export const LOAD_LAST_30_DAYS_TRANSACTION = '[actions] load 30 days transaction data'
/* mutations */
export const SET_DATA_TRANSACTION = '[mutations] set all data transactions'
export const SET_DATA_OUTSTANDING_TRANSACTION = '[mutations] set data outstanding transaction'
export const SET_DATA_LAST_30_DAYS_TRANSACTION = '[mutations] set data last 30 days transaction'

/*-----------------------------------------------------*
 * DEBT                                                *
 * ----------------------------------------------------*/
/* actions */
export const CREATE_DEBT = '[actions] create data debt'
export const UPDATE_DEBT = '[actions] update data debt'
export const LOAD_DATA_DEBT = '[actions] load data detail debt by customer'
export const LOAD_DATA_SUMMARY_DEBT = '[actions] load data summary debt group by customer'
export const LOAD_DATA_OUTSTANDING_DEBT = '[actions] load data outstanding debt'
/* mutations */
export const SET_DATA_DEBT = '[mutations] set all data debt'
export const SET_DATA_SUMMARY_DEBT = '[mutations] set all data summary debt'
export const SET_DATA_OUTSTANDING_DEBT = '[mutations] set all data outstanding debt'
export const RESET_DETAIL_DEBT = '[mutations] reset detail debt'

/*-----------------------------------------------------*
 * RECEIVABLE                                          *
 * ----------------------------------------------------*/
/* actions */
export const LOAD_RECEIVABLES = '[actions] load receivables'
export const LOAD_OUTSTANDING_RECEIVABLES = '[actions] load outstanding receivables'
export const LOAD_RECEIVABLE_SUMMARY = '[actions] load receivable summary'
export const LOAD_RECEIVABLE_DETAIL = '[actions] load receivable detail'
export const CREATE_MANUAL_RECEIVABLE = '[actions] create manual receivable'
export const ADD_RECEIVABLE_PAYMENT = '[actions] add receivable payment'
export const VOID_RECEIVABLE = '[actions] void receivable'
/* mutations */
export const SET_RECEIVABLES = '[mutations] set receivables'
export const SET_OUTSTANDING_RECEIVABLES = '[mutations] set outstanding receivables'
export const SET_RECEIVABLE_SUMMARY = '[mutations] set receivable summary'
export const SET_SELECTED_RECEIVABLE = '[mutations] set selected receivable'
export const SET_LOADING_RECEIVABLE = '[mutations] set loading receivable'
export const SET_LOADING_RECEIVABLE_SUMMARY = '[mutations] set loading receivable summary'
export const SET_LOADING_RECEIVABLE_PAYMENT = '[mutations] set loading receivable payment'
export const SET_LOADING_RECEIVABLE_VOID = '[mutations] set loading receivable void'
export const SET_LOADING_RECEIVABLE_CREATE = '[mutations] set loading receivable create'
export const SET_HASVOIDED = '[mutations] set receivable has voided'
export const SET_HAS_CREATED_RECEIVABLE = '[mutations] set receivable has created'

/*-----------------------------------------------------*
 * PAYMENT METHOD                                      *
 * ----------------------------------------------------*/
/* actions */
export const LOAD_PAYMENT_METHODS = '[actions] load payment methods'
export const LOAD_ACTIVE_PAYMENT_METHODS = '[actions] load active payment methods'
export const CREATE_PAYMENT_METHOD = '[actions] create payment method'
export const UPDATE_PAYMENT_METHOD = '[actions] update payment method'
export const DEACTIVATE_PAYMENT_METHOD = '[actions] deactivate payment method'
/* mutations */
export const SET_PAYMENT_METHODS = '[mutations] set payment methods'
export const SET_ACTIVE_PAYMENT_METHODS = '[mutations] set active payment methods'
export const SET_LOADING_PAYMENT_METHOD = '[mutations] set loading payment method'
export const SET_LOADING_PAYMENT_METHOD_CREATE = '[mutations] set loading payment method create'
export const SET_LOADING_PAYMENT_METHOD_UPDATE = '[mutations] set loading payment method update'
export const SET_PAYMENT_METHOD_HAS_SAVED = '[mutations] set payment method has saved'

/*-----------------------------------------------------*
 * DASHBOARD                                           *
 * ----------------------------------------------------*/
/* actions */
export const LOAD_DASHBOARD_OUTSTANDING_PAYMENTS = '[actions] load dashboard outstanding payments'
export const LOAD_DASHBOARD_PENDING_TITIP_KIRIM = '[actions] load dashboard pending titip kirim'
/* mutations */
export const SET_DASHBOARD_OUTSTANDING_PAYMENTS = '[mutations] set dashboard outstanding payments'
export const SET_DASHBOARD_OUTSTANDING_SUMMARY = '[mutations] set dashboard outstanding summary'
export const SET_DASHBOARD_PENDING_TITIP_KIRIM = '[mutations] set dashboard pending titip kirim'
export const SET_DASHBOARD_PENDING_SUMMARY = '[mutations] set dashboard pending summary'
export const SET_LOADING_DASHBOARD_OUTSTANDING = '[mutations] set loading dashboard outstanding'
export const SET_LOADING_DASHBOARD_PENDING = '[mutations] set loading dashboard pending'

/*-----------------------------------------------------*
 * USER                                                *
 * ----------------------------------------------------*/

/* actions */
export const LOAD_CURRENT_USER = '[actions] load current user'
export const UPDATE_CURRENT_USER = '[actions] update current user'
export const CREATE_USER = '[actions] create new user'
/* mutations */
export const SET_DATA_CURRENT_USER = '[mutations] set data current'
