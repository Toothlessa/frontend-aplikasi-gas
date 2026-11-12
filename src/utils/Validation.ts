export default class Validations {

  /* ======================================================*
  * ERROR CODE USER                                        *
  * =======================================================*/
  static getErrorMessageFromCodeUser(errorCode: string): string {
    switch (errorCode) {
      case "EMAIL_PASSWORD_WRONG":
        return "Email or password is wrong.";
      case "USERNAME_EXISTS":
        return "Username already exists.";
      case "EMAIL_EXISTS":
        return "Email already exists.";
      case "The email field is required.":
        return "Please enter the email.";
      case "The password field is required.":
        return "Please enter the password.";
      case "The username field is required.":
        return "Please enter the username.";
      default:
        return "Unexpected error occurred. Please try again.";
    }
  }

  /*======================================================*
  * ERROR CODE MASTER ITEM                                  *
  * =======================================================*/
  static getErrorMessageCodeFromMasterItem(errorCode: string): string {
    switch (errorCode) {
      case "The item name field is required.":
        return "Please fill in the item name.";
      case "The category id field is required.":
        return "Please fill in the category.";
      case "The cost of goods sold field is required.":
        return "Please fill in the cost of goods.";
      case "The selling price field is required.":
        return "Please fill in the selling price.";
      case "The owner id field is required.":
        return "Please select the owner.";
      case "ITEM_NAME_EXISTS":
        return "Item name already exists.";
      default:
        return "Unexpected error occurred. Please try again.";
    }
  }

  /* ======================================================*
  * ERROR CODE CATEGORY ITEM                               *
  * =======================================================*/
  static getErrorMessageCodeFromCategoryItem(errorCode: string): string {
    switch (errorCode) {
      case "NAME_EXISTS":
        return "Category item name already exists.";
      case "The name field is required.":
        return "Please fill in the category name.";
      case "The prefix field is required.":
        return "Please fill in the prefix name.";
      default:
        return "Unexpected error occurred. Please try again.";
    }
  }

  static getErrorMessageFromCodeCustomer(errorCode: string): string {
    switch (errorCode) {
      case "CUSTOMER_NAME_EXISTS":
        return "Customer name already used.";
      case "EMAIL_EXISTS":
        return "Email already exists.";
      case "The customer name field is required.":
        return "Please fill in the customer name.";
      case "The customer type field is required.":
        return "Please fill in the customer type.";
      case "The type field is required.":
        return "Please select a customer type.";
      case "The csv file failed to upload.":
        return "Failed to upload CSV file, please try again.";
      case "The csv file field must be a file of type: csv, txt.":
        return "CSV file error, please check the file format and try again.";
      default:
        return "Unexpected error occurred. Please try again.";
    }
  }

  /* ======================================================*
  * ERROR CODE ASSET                                       *
  * =======================================================*/
  static getErrorMessageCodeFromAsset(errorCode: string): string {
    switch (errorCode) {
      case "The item id field is required.":
        return "Please select an asset name.";
      case "The owner id field is required.":
        return "Please select an owner.";
      case "The quantity field is required.":
        return "Please fill in the quantity.";
      case "The cogs field is required.":
        return "Please fill in the cost of goods.";
      case "The selling price field is required.":
        return "Please fill in the selling price.";
      default:
        return "Unexpected error occurred. Please try again.";
    }
  }

  /* =======================================================*
  * ERROR CODE ASSET OWNER                                  *
  * ========================================================*/
  static getErrorMessageCodeFromAssetOwner(errorCode: string): string {
    switch (errorCode) {
      case "The owner id field is required.":
        return "Please select an owner.";
      case "The name field is required.":
        return "Please fill in the owner name.";
      default:
        return "Unexpected error occurred. Please try again.";
    }
  }

  /*=======================================================*
  * ERROR CODE TRANSACTION                                 *
  * =======================================================*/
  static getErrorMessageCodeFromTransaction(errorCode: string): string {
    switch (errorCode) {
      case "The customer id field is required.":
        return "Please select a customer.";
      default:
        return "Unexpected error occurred. Please try again.";
    }
  }

  /*======================================================*
  * ERROR CODE DEBT                                       *
  * ======================================================*/
  static getErrorMessageCodeFromDebt(errorCode: string): string {
    switch (errorCode) {
      case "The owner id field is required.":
        return "Please select an owner.";
      case "The name field is required.":
        return "Please fill in the owner name.";
      case "The customer id field must be a number.":
        return "Please select a customer.";
      default:
        return "Unexpected error occurred. Please try again.";
    }
  }

  /* ======================================================*
  * ERROR CODE STOCK                                       *
  * =======================================================*/
  static getErrorMessageCodeFromStock(errorCode: string): string {
    switch (errorCode) {
      case "The item id field is required.":
        return "Please select an asset name.";
      case "The stock field is required.":
        return "Please fill in the stock.";
      default:
        return "Unexpected error occurred. Please try again.";
    }
  }
}
