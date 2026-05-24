// src/scrapers/blinkit/parser.js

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
// TEXT HELPER
// ============================================================

function extractText(field) {

  if (!field) {

    return null;
  }

  if (

    typeof field ===
    'string'

  ) {

    return field.trim();
  }

  if (

    typeof field.text ===
    'string'

  ) {

    return field.text.trim();
  }

  if (

    typeof field.value ===
    'string'

  ) {

    return field.value.trim();
  }

  return null;
}

// ============================================================
// QUANTITY PARSER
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
  data,
  searchQuery = ''
) {

  const products = [];

  // ==========================================================
  // RECURSIVE TRAVERSAL
  // ==========================================================

  function traverse(obj) {

    // ========================================================
    // NULL CHECK
    // ========================================================

    if (

      !obj ||

      typeof obj !==
      'object'

    ) {

      return;
    }

    // ========================================================
    // PRODUCT DETECTION
    // ========================================================

    if (

      obj.display_name &&

      obj.normal_price &&

      obj.display_name.text &&

      obj.normal_price.text

    ) {

      // ======================================================
      // PRODUCT NAME
      // ======================================================

      const productName =

        obj.display_name.text
          .trim();

      // ======================================================
      // CATEGORY
      // ======================================================

      const category =

        obj.l1_category ||

        obj.category ||

        obj.meta?.category ||

        'other';

      // ======================================================
      // EARLY QUERY FILTER
      // HUGE OPTIMIZATION
      // ======================================================

      const relevant =

        isRelevantProduct(

          productName,

          category,

          searchQuery
        );

      if (!relevant) {

        return;
      }

      // ======================================================
      // DUPLICATE CHECK
      // ======================================================

      const uniqueKey =

        `${productName}_${obj.id}`;

      if (

        seenProducts.has(
          uniqueKey
        )

      ) {

        return;
      }

      seenProducts.add(
        uniqueKey
      );

      // ======================================================
      // PRICE
      // ======================================================

      const price =

        Number(

          obj.normal_price.text
            .replace(/[^\d]/g, '')
        ) || 0;

      // ======================================================
      // MRP
      // ======================================================

      const mrp =

        obj.mrp

          ? Number(

              obj.mrp.text
                .replace(/[^\d]/g, '')
            )

          : 0;

      // ======================================================
      // QUANTITY TEXT
      // ======================================================

      let quantityText =
        null;

      // ======================================================
      // QUANTITY REGEX
      // ======================================================

      const quantityRegex =

        /\b\d+(?:\.\d+)?\s?(kg|g|gm|grams?|mg|ml|l|litre|liter|ltr|cl|pcs|pc|piece|pieces|pack|packs|pouch|bottle|carton|loaf|slice)\b/i;

      // ======================================================
      // CANDIDATE FIELDS
      // ======================================================

      const candidateFields = [

        obj.pack_size,

        obj.quantity,

        obj.subtitle,

        obj.details,

        obj.description,

        obj.short_description,

        obj.product_size,

        obj.size,

        obj.net_quantity,

        obj.variant_text,

        obj.meta
      ];

      // ======================================================
      // DIRECT SEARCH
      // ======================================================

      for (const field of candidateFields) {

        const text =
          extractText(field);

        if (

          text &&
          quantityRegex.test(text)

        ) {

          quantityText = text;

          break;
        }
      }

      // ======================================================
      // OBJECT FALLBACK
      // ======================================================

      if (!quantityText) {

        const serialized =

          JSON.stringify(obj);

        const match =

          serialized.match(

            /\d+(?:\.\d+)?\s?(kg|g|gm|grams?|mg|ml|l|litre|liter|ltr|cl|pcs|pc|piece|pieces|pack|packs|pouch|bottle|carton|loaf|slice)/i
          );

        if (match) {

          quantityText =
            match[0];
        }
      }

      // ======================================================
      // PRODUCT NAME FALLBACK
      // ======================================================

      if (!quantityText) {

        const nameMatch =

          productName.match(

            /\d+(?:\.\d+)?\s?(kg|g|gm|grams?|mg|ml|l|litre|liter|ltr|cl|pcs|pc|piece|pieces|pack|packs|pouch|bottle|carton|loaf|slice)/i
          );

        if (nameMatch) {

          quantityText =
            nameMatch[0];
        }
      }

      // ======================================================
      // PARSE QUANTITY
      // ======================================================

      const {

        quantity,

        unit,

        weightInGrams

      } = parseQuantity(
        quantityText
      );

      // ======================================================
      // BARCODE
      // ======================================================

      const barcode =

        obj.barcode ||

        obj.ean ||

        obj.upc ||

        obj.gtin ||

        obj.gtin14 ||

        obj.product_barcode ||

        obj.product_ean ||

        obj.meta?.barcode ||

        obj.meta?.ean ||

        obj.meta?.upc ||

        obj.meta?.gtin ||

        null;

      // ======================================================
      // IMAGE
      // ======================================================

      const image =

        obj.image?.url ||

        obj.image_url ||

        obj.thumbnail ||

        obj.image ||

        obj.product_image ||

        null;

      // ======================================================
      // FINAL PRODUCT
      // ======================================================

      const product = {

        platform:
          'Blinkit',

        product:
          productName,

        category,

        image,

        price,

        mrp,

        barcode,

        inventory:
          obj.inventory || 0,

        merchant_id:
          obj.merchant_id || 'N/A',

        quantityText,

        quantity,

        unit,

        weightInGrams,

        raw: obj
      };

      // ======================================================
      // DEBUG
      // ======================================================

      console.log(
        '\n======================'
      );

      console.log(
        'BLINKIT PRODUCT'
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

      // ======================================================
      // STORE PRODUCT
      // ======================================================

      products.push(
        product
      );
    }

    // ========================================================
    // RECURSION
    // ========================================================

    for (const key in obj) {

      traverse(obj[key]);
    }
  }

  // ==========================================================
  // START
  // ==========================================================

  traverse(data);

  return products;
}