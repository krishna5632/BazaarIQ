// src/scrapers/zepto/parser.js

// ============================================================
// DUPLICATE TRACKER
// ============================================================

const seenProducts =
  new Set();

// ============================================================
// QUERY CATEGORY MAP
// ============================================================

const queryCategoryMap = {

  milk: [
    'milk'
  ],

  bread: [
    'bread'
  ],

  icecream: [
    'icecream'
  ],

  curd: [
    'curd'
  ],

  paneer: [
    'paneer'
  ],

  chips: [
    'chips'
  ],

  biscuit: [
    'biscuit'
  ],

  chocolate: [
    'chocolate'
  ],

  juice: [
    'juice'
  ],

  noodles: [
    'noodles'
  ]
};

// ============================================================
// NORMALIZE CATEGORY
// ============================================================

function normalizeCategory(category = '') {

  return category

    .toLowerCase()

    .replace(
      /[^a-z]/g,
      ''
    )

    .trim();
}

// ============================================================
// PARSE QUANTITY
// ============================================================

function parseQuantity(quantityText) {

  let quantity = null;

  let unit = null;

  let weightInGrams =
    null;

  if (!quantityText) {

    return {

      quantity,

      unit,

      weightInGrams
    };
  }

  // ==========================================================
  // NORMALIZE
  // ==========================================================

  const normalizedQuantity =

    quantityText
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();

  // ==========================================================
  // MULTIPACK
  // ==========================================================

  let match =

    normalizedQuantity.match(

      /(\d+)\s*x\s*(\d+(?:\.\d+)?)\s?(kg|g|gm|mg|ml|l|litre|liter|ltr|cl)/i
    );

  if (match) {

    const packCount =
      parseFloat(match[1]);

    const singleQty =
      parseFloat(match[2]);

    unit =
      match[3]
        .toLowerCase();

    quantity =
      packCount *
      singleQty;
  }

  // ==========================================================
  // STANDARD
  // ==========================================================

  else {

    match =

      normalizedQuantity.match(

        /(\d+(?:\.\d+)?)\s?(kg|g|gm|grams?|mg|ml|l|litre|liter|ltr|cl|pcs|pc|piece|pieces|pack|packs|pouch|bottle|carton|loaf|slice)/i
      );

    if (match) {

      quantity =
        parseFloat(
          match[1]
        );

      unit =
        match[2]
          .toLowerCase();
    }
  }

  // ==========================================================
  // STANDARDIZATION
  // ==========================================================

  if (

    quantity &&
    unit

  ) {

    switch (unit) {

      case 'kg':

        weightInGrams =
          quantity * 1000;

        break;

      case 'g':

      case 'gm':

      case 'grams':

        weightInGrams =
          quantity;

        break;

      case 'mg':

        weightInGrams =
          quantity / 1000;

        break;

      case 'l':

      case 'litre':

      case 'liter':

      case 'ltr':

        weightInGrams =
          quantity * 1000;

        break;

      case 'ml':

        weightInGrams =
          quantity;

        break;

      case 'cl':

        weightInGrams =
          quantity * 10;

        break;

      default:

        weightInGrams =
          null;
    }
  }

  return {

    quantity,

    unit,

    weightInGrams
  };
}

// ============================================================
// QUERY FILTER
// ============================================================

function isRelevantProduct(
  productName,
  category,
  query
) {

  if (!query) {

    return true;
  }

  const normalizedQuery =

    query.toLowerCase();

  const text =

    productName.toLowerCase();

  const normalizedCategory =

    normalizeCategory(
      category
    );

  // ==========================================================
  // DIRECT MATCH
  // ==========================================================

  if (

    text.includes(
      normalizedQuery
    )

  ) {

    return true;
  }

  // ==========================================================
  // CATEGORY MATCH
  // ==========================================================

  const mappedCategories =

    queryCategoryMap[
      normalizedQuery
    ] || [];

  return mappedCategories.includes(
    normalizedCategory
  );
}

// ============================================================
// MAIN PARSER
// ============================================================

export function extractProducts(
  obj,
  searchQuery = ''
) {

  const products = [];

  // ==========================================================
  // NULL CHECK
  // ==========================================================

  if (

    !obj ||

    typeof obj !== 'object'

  ) {

    return products;
  }

  // ==========================================================
  // ZEPTO PRODUCT STRUCTURE
  // ==========================================================

  if (

    obj.productResponse &&

    obj.productResponse.product &&

    obj.productResponse.productVariant

  ) {

    const product =
      obj.productResponse.product;

    const variant =
      obj.productResponse.productVariant;

    // ========================================================
    // PRODUCT NAME
    // ========================================================

    const productName =

      product.name?.trim() ||

      'Unknown Product';

    // ========================================================
    // CATEGORY
    // ========================================================

    const category =

      obj.productResponse
        .primaryCategoryName ||

      product.category ||

      'other';

    // ========================================================
    // EARLY QUERY FILTER
    // HUGE OPTIMIZATION
    // ========================================================

    const relevant =

      isRelevantProduct(

        productName,

        category,

        searchQuery
      );

    if (!relevant) {

      return products;
    }

    // ========================================================
    // DUPLICATE CHECK
    // ========================================================

    const uniqueKey =

      `${productName}_${variant.id}`;

    if (

      seenProducts.has(
        uniqueKey
      )

    ) {

      return products;
    }

    seenProducts.add(
      uniqueKey
    );

    // ========================================================
    // QUANTITY
    // ========================================================

    const quantityText =

      variant.formattedPacksize ||

      variant.packsize ||

      variant.quantity ||

      null;

    const {

      quantity,

      unit,

      weightInGrams

    } = parseQuantity(
      quantityText
    );

    // ========================================================
    // BARCODE
    // ========================================================

    const barcode =

      variant.barcode ||

      variant.ean ||

      variant.upc ||

      variant.gtin ||

      variant.gtin14 ||

      product.barcode ||

      product.ean ||

      product.upc ||

      product.gtin ||

      product.product_barcode ||

      product.product_ean ||

      obj.barcode ||

      obj.ean ||

      obj.upc ||

      obj.gtin ||

      null;

    // ========================================================
    // IMAGE
    // ========================================================

    const image =

      product.image?.url ||

      product.image ||

      variant.image?.url ||

      variant.image ||

      null;

    // ========================================================
    // FINAL PRODUCT
    // ========================================================

    const finalProduct = {

      platform:
        'Zepto',

      product:
        productName,

      brand:
        product.brand || null,

      category,

      price:

        obj.productResponse
          .sellingPrice / 100,

      mrp:

        obj.productResponse
          .mrp / 100,

      barcode,

      inventory:

        obj.productResponse
          .availableQuantity || 0,

      quantityText,

      quantity,

      unit,

      weightInGrams,

      image,

      raw: obj
    };

    // ========================================================
    // DEBUG
    // ========================================================

    console.log(
      '\n======================'
    );

    console.log(
      'ZEPTO PRODUCT'
    );

    console.log(
      '======================'
    );

    console.log({

      product:
        productName,

      category,

      barcode,

      quantity,

      unit
    });

    // ========================================================
    // STORE PRODUCT
    // ========================================================

    products.push(
      finalProduct
    );
  }

  // ==========================================================
  // RECURSIVE TRAVERSAL
  // ==========================================================

  for (const key in obj) {

    const nestedProducts =

      extractProducts(

        obj[key],

        searchQuery
      );

    if (

      nestedProducts &&
      nestedProducts.length

    ) {

      products.push(
        ...nestedProducts
      );
    }
  }

  return products;
}