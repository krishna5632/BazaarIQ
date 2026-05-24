// services/normalizeProducts.js

import { extractAttributes }
from './extractAttributes.js';

import { generateEmbedding }
from './embedding.js';

// ============================================================
// EMBEDDING CACHE
// ============================================================

const embeddingCache =
  new Map();

// ============================================================
// STOP WORDS
// ============================================================

const stopWords = [

  'fresh',

  'premium',

  'best',

  'combo',

  'new',

  'special',

  'original',

  'extra',

  'healthy',

  'natural',

  'lite',

  'plus',

  'real',

  'pure',

  'classic',

  'with',

  'and',

  'flavour',

  'flavor',

  'pack',

  'packs',

  'pcs',

  'pc'
];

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
// CLEAN PRODUCT NAME
// ============================================================

function cleanProductName(name) {

  let text =
    name.toLowerCase();

  // ==========================================================
  // REMOVE SPECIAL CHARS
  // ==========================================================

  text =

    text.replace(
      /[^\w\s]/g,
      ' '
    );

  // ==========================================================
  // NORMALIZE SPACES
  // ==========================================================

  text =

    text.replace(
      /\s+/g,
      ' '
    ).trim();

  // ==========================================================
  // TOKENIZATION
  // ==========================================================

  let tokens =

    text.split(/\s+/);

  // ==========================================================
  // REMOVE SMALL TOKENS
  // ==========================================================

  tokens =

    tokens.filter(
      token =>

        token &&
        token.length > 1
    );

  // ==========================================================
  // REMOVE STOP WORDS
  // ==========================================================

  tokens =

    tokens.filter(
      token =>

        !stopWords.includes(
          token
        )
    );

  // ==========================================================
  // REMOVE DUPLICATES
  // ==========================================================

  tokens =

    [...new Set(tokens)];

  // ==========================================================
  // SORT TOKENS
  // ==========================================================

  tokens.sort();

  // ==========================================================
  // NORMALIZED NAME
  // ==========================================================

  const normalizedName =

    tokens.join(' ');

  return {

    normalizedName,

    tokens
  };
}

// ============================================================
// GET EMBEDDING
// ============================================================

async function getEmbedding(text) {

  // ==========================================================
  // CACHE HIT
  // ==========================================================

  if (

    embeddingCache.has(text)

  ) {

    console.log(
      `CACHE HIT: ${text}`
    );

    return embeddingCache.get(
      text
    );
  }

  // ==========================================================
  // GENERATE EMBEDDING
  // ==========================================================

  console.log(
    '\n======================'
  );

  console.log(
    'GENERATING EMBEDDING'
  );

  console.log(
    '======================'
  );

  console.log(text);

  try {

    const embedding =

      await generateEmbedding(
        text
      );

    // ========================================================
    // STORE CACHE
    // ========================================================

    embeddingCache.set(
      text,
      embedding
    );

    return embedding;

  } catch (error) {

    console.error(
      'Embedding Error:',
      text,
      error
    );

    return null;
  }
}

// ============================================================
// QUERY FILTER
// ============================================================

function isRelevantProduct(
  product,
  attributes
) {

  const query =

    (
      product.searchQuery ||
      ''
    ).toLowerCase();

  // ==========================================================
  // NO QUERY
  // ==========================================================

  if (!query) {

    return true;
  }

  // ==========================================================
  // PRODUCT TEXT
  // ==========================================================

  const text =

    product.product
      .toLowerCase();

  // ==========================================================
  // CATEGORY
  // ==========================================================

  const category =

    attributes.category
      ?.toLowerCase();

  // ==========================================================
  // DIRECT TEXT MATCH
  // ==========================================================

  if (

    text.includes(query)

  ) {

    return true;
  }

  // ==========================================================
  // CATEGORY MATCH
  // ==========================================================

  const mappedCategories =

    queryCategoryMap[
      query
    ] || [];

  if (

    mappedCategories.includes(
      category
    )

  ) {

    return true;
  }

  // ==========================================================
  // NOT RELEVANT
  // ==========================================================

  return false;
}

// ============================================================
// NORMALIZE PRODUCTS
// ============================================================

export async function normalizeProducts(products) {

  const normalizedProducts =
    [];

  const uniqueTexts =
    new Set();

  // ==========================================================
  // PREPROCESS PRODUCTS
  // ==========================================================

  const processedProducts =
    [];

  for (const product of products) {

    // ========================================================
    // CLEAN PRODUCT NAME
    // ========================================================

    const {

      normalizedName,

      tokens

    } = cleanProductName(
      product.product
    );

    // ========================================================
    // ATTRIBUTES
    // ========================================================

    const attributes =

      extractAttributes(
        product.product
      );

    // ========================================================
    // QUERY FILTERING
    // HUGE OPTIMIZATION
    // ========================================================

    const relevant =

      isRelevantProduct(
        product,
        attributes
      );

    // ========================================================
    // SKIP UNRELATED PRODUCTS
    // ========================================================

    if (!relevant) {

      console.log(
        `SKIPPED: ${product.product}`
      );

      continue;
    }

    // ========================================================
    // STORE UNIQUE TEXT
    // ========================================================

    uniqueTexts.add(
      normalizedName
    );

    processedProducts.push({

      ...product,

      normalizedName,

      tokens,

      attributes
    });
  }

  // ==========================================================
  // EMBEDDING MAP
  // ==========================================================

  const embeddingMap =
    new Map();

  // ==========================================================
  // GENERATE EMBEDDINGS
  // ==========================================================

  for (const text of uniqueTexts) {

    const embedding =

      await getEmbedding(
        text
      );

    embeddingMap.set(
      text,
      embedding
    );
  }

  // ==========================================================
  // ATTACH EMBEDDINGS
  // ==========================================================

  for (const product of processedProducts) {

    normalizedProducts.push({

      ...product,

      embedding:

        embeddingMap.get(
          product.normalizedName
        ) || null
    });
  }

  // ==========================================================
  // DEBUG
  // ==========================================================

  console.log(
    '\n======================'
  );

  console.log(
    'NORMALIZATION COMPLETE'
  );

  console.log(
    '======================'
  );

  console.log({

    originalProducts:
      products.length,

    filteredProducts:
      processedProducts.length,

    uniqueEmbeddings:
      uniqueTexts.size,

    cacheSize:
      embeddingCache.size
  });

  // ==========================================================
  // RETURN
  // ==========================================================

  return normalizedProducts;
}