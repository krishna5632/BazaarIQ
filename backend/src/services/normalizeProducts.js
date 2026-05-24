// services/normalizeProducts.js

import { extractAttributes }
from './extractAttributes.js';

import { generateEmbedding }
from './embedding.js';

// ========================================
// NORMALIZE PRODUCTS
// ========================================

export async function normalizeProducts(products) {

  // ========================================
  // STOP WORDS
  // ========================================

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

    'classic'
  ];

  // ========================================
  // PROCESS PRODUCTS
  // ========================================

  // Process products sequentially to avoid spawning many
  // concurrent heavy embedding requests which can exhaust
  // memory/CPU on constrained machines.
  const normalizedProducts = [];

  for (const product of products) {

    // ========================================
    // LOWERCASE
    // ========================================

    let text =

      product.product
        .toLowerCase();

    // ========================================
    // REMOVE SPECIAL CHARS
    // ========================================

    text =

      text.replace(

        /[^\w\s]/g,

        ' '
      );

    // ========================================
    // NORMALIZE SPACES
    // ========================================

    text =

      text.replace(

        /\s+/g,

        ' '

      ).trim();

    // ========================================
    // TOKENIZATION
    // ========================================

    let tokens =

      text.split(/\s+/);

    // ========================================
    // REMOVE SMALL TOKENS
    // ========================================

    tokens =

      tokens.filter(
        token =>

          token &&
          token.length > 1
      );

    // ========================================
    // REMOVE STOPWORDS
    // ========================================

    tokens =

      tokens.filter(
        token =>

          !stopWords.includes(
            token
          )
      );

    // ========================================
    // REMOVE DUPLICATES
    // ========================================

    tokens =

      [...new Set(tokens)];

    // ========================================
    // SORT TOKENS
    // ========================================

    tokens.sort();

    // ========================================
    // NORMALIZED NAME
    // ========================================

    const normalizedName =

      tokens.join(' ');

    // ========================================
    // ATTRIBUTES
    // ========================================

    const attributes =

      extractAttributes(
        product.product
      );

    // ========================================
    // GENERATE EMBEDDING (sequential, with error handling)
    // ========================================

    console.log(
      '\n======================'
    );

    console.log(
      'GENERATING EMBEDDING'
    );

    console.log(
      '======================'
    );

    console.log(
      normalizedName
    );

    try {

      const embedding =

        await generateEmbedding(
          normalizedName
        );

      normalizedProducts.push({

        ...product,

        normalizedName,

        tokens,

        attributes,

        embedding
      });

    } catch (err) {

      console.error(
        'Error generating embedding for',
        normalizedName,
        err
      );

      normalizedProducts.push({

        ...product,

        normalizedName,

        tokens,

        attributes,

        embedding: null
      });
    }
  }

  // ========================================
  // RETURN PRODUCTS
  // ========================================

  return normalizedProducts;
}