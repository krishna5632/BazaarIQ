// services/compareProducts.js

import { normalizeProducts }
from './normalizeProducts.js';

import { calculateSimilarity }
from './similarity.js';

// ============================================================
// WEIGHTS
// ============================================================

const WEIGHTS = {

  similarity: 0.45,

  brand: 0.20,

  weight: 0.15,

  flavor: 0.10,

  barcode: 0.10,
};

// ============================================================
// THRESHOLDS
// ============================================================

const MATCH_THRESHOLD = 0.58;

const SIMILARITY_FLOOR = 0.35;

// ============================================================
// WEIGHT TOLERANCE
// ============================================================

const WEIGHT_TOLERANCE_RATIO =
  0.20;

const WEIGHT_TOLERANCE_MAX_G =
  200;

// ============================================================
// MATCH SCORE ENGINE
// ============================================================

function weightedMatchScore(a, b) {

  // ==========================================================
  // BARCODE MATCH
  // ==========================================================

  const sameBarcode =

    a.barcode &&

    b.barcode &&

    a.barcode === b.barcode;

  if (sameBarcode) {

    return {

      score: 1,

      similarityScore: 1,

      barcodeScore: 1,

      debug: 'barcode_match'
    };
  }

  // ==========================================================
  // CATEGORY GUARD
  // ==========================================================

  const catA =
    a.attributes.category;

  const catB =
    b.attributes.category;

  if (

    catA !== 'other' &&

    catB !== 'other' &&

    catA !== catB

  ) {

    return {

      score: 0,

      debug:
        'category_mismatch'
    };
  }

  // ==========================================================
  // EMBEDDING SIMILARITY
  // ==========================================================

  const similarityScore =

    calculateSimilarity(

      a.embedding,

      b.embedding
    );

  // ==========================================================
  // FAST REJECT
  // ==========================================================

  if (

    similarityScore <
    SIMILARITY_FLOOR

  ) {

    return {

      score: 0,

      similarityScore,

      debug:
        'similarity_floor_reject'
    };
  }

  // ==========================================================
  // BRAND SCORE
  // ==========================================================

  let brandScore = 0.5;

  if (

    a.attributes.brand &&

    b.attributes.brand

  ) {

    brandScore =

      a.attributes.brand ===
      b.attributes.brand

        ? 1
        : 0;
  }

  // ==========================================================
  // FLAVOR SCORE
  // ==========================================================

  const flavorA =
    a.attributes.flavor || [];

  const flavorB =
    b.attributes.flavor || [];

  let flavorScore = 0.5;

  if (

    flavorA.length > 0 &&

    flavorB.length > 0

  ) {

    flavorScore =

      flavorA.some(
        flavor =>

          flavorB.includes(
            flavor
          )
      )

        ? 1
        : 0;
  }

  // ==========================================================
  // HARD FLAVOR REJECT
  // ==========================================================

  if (flavorScore === 0) {

    return {

      score: 0,

      similarityScore,

      debug:
        'flavor_mismatch'
    };
  }

  // ==========================================================
  // WEIGHT SCORE
  // ==========================================================

  let weightScore = 0.5;

  const wA =
    a.attributes
      .weightInGrams;

  const wB =
    b.attributes
      .weightInGrams;

  if (wA && wB) {

    const diff =

      Math.abs(
        wA - wB
      );

    const tolerance =

      Math.min(

        Math.max(wA, wB) *

        WEIGHT_TOLERANCE_RATIO,

        WEIGHT_TOLERANCE_MAX_G
      );

    weightScore =

      Math.max(

        0,

        1 -

        diff /
        (2 * tolerance)
      );
  }

  // ==========================================================
  // BARCODE SCORE
  // ==========================================================

  let barcodeScore = 0;

  if (

    a.barcode &&

    b.barcode

  ) {

    barcodeScore =

      a.barcode === b.barcode

        ? 1
        : 0;
  }

  // ==========================================================
  // FINAL SCORE
  // ==========================================================

  const score =

    similarityScore *
      WEIGHTS.similarity +

    brandScore *
      WEIGHTS.brand +

    weightScore *
      WEIGHTS.weight +

    flavorScore *
      WEIGHTS.flavor +

    barcodeScore *
      WEIGHTS.barcode;

  return {

    score,

    similarityScore,

    brandScore,

    weightScore,

    flavorScore,

    barcodeScore
  };
}

// ============================================================
// COMPARE PRODUCTS
// ============================================================

export async function compareProducts(allProducts) {

  // ==========================================================
  // NORMALIZE
  // ==========================================================

  const normalizedProducts =

    await normalizeProducts(
      allProducts
    );

  // ==========================================================
  // QUERY FILTERING
  // ==========================================================

  const filteredProducts =

    normalizedProducts.filter(
      product => {

        const query =

          (
            product.searchQuery ||
            ''
          ).toLowerCase();

        // ======================================
        // NO QUERY
        // ======================================

        if (!query) {

          return true;
        }

        const text =

          product.product
            .toLowerCase();

        const category =

          product.attributes
            .category
            ?.toLowerCase();

        // ======================================
        // KEEP RELEVANT PRODUCTS
        // ======================================

        return (

          text.includes(query) ||

          category.includes(query)
        );
      }
    );

  // ==========================================================
  // CATEGORY BUCKETS
  // ==========================================================

  const categoryBuckets = {};

  for (const product of filteredProducts) {

    const category =

      product.attributes
        .category || 'other';

    if (

      !categoryBuckets[
        category
      ]

    ) {

      categoryBuckets[
        category
      ] = [];
    }

    categoryBuckets[
      category
    ].push(product);
  }

  // ==========================================================
  // PRODUCT GROUPS
  // ==========================================================

  const productGroups = [];

  // ==========================================================
  // PROCESS EACH CATEGORY
  // ==========================================================

  for (

    const category in
    categoryBuckets

  ) {

    const categoryProducts =

      categoryBuckets[
        category
      ];

    console.log(
      `\nCATEGORY BUCKET: ${category}`
    );

    console.log(
      `TOTAL PRODUCTS: ${categoryProducts.length}`
    );

    // ========================================================
    // BRAND BUCKETS
    // ========================================================

    const brandBuckets = {};

    for (const product of categoryProducts) {

      const brand =

        product.attributes
          .brand || 'unknown';

      if (

        !brandBuckets[
          brand
        ]

      ) {

        brandBuckets[
          brand
        ] = [];
      }

      brandBuckets[
        brand
      ].push(product);
    }

    // ========================================================
    // PROCESS EACH BRAND
    // ========================================================

    for (

      const brand in
      brandBuckets

    ) {

      const products =

        brandBuckets[
          brand
        ];

      console.log(
        `BRAND BUCKET: ${brand}`
      );

      console.log(
        `PRODUCTS: ${products.length}`
      );

      // ======================================================
      // GROUP PRODUCTS
      // ======================================================

      for (const product of products) {

        let bestGroup =
          null;

        let bestScore =
          -1;

        // ====================================================
        // CHECK EXISTING GROUPS
        // ====================================================

        for (const group of productGroups) {

          // ================================================
          // CATEGORY FAST CHECK
          // ================================================

          if (

            group[0]
              .attributes
              .category !==
            product.attributes
              .category

          ) {

            continue;
          }

          let totalScore = 0;

          let comparisons = 0;

          // ================================================
          // CHECK MEMBERS
          // ================================================

          for (const member of group) {

            const match =

              weightedMatchScore(
                product,
                member
              );

            totalScore +=
              match.score;

            comparisons++;

            // ==============================================
            // DEBUG
            // ==============================================

            console.log(
              '\n======================'
            );

            console.log(
              'MATCH CHECK'
            );

            console.log(
              '======================'
            );

            console.log(
              product.product
            );

            console.log('↕');

            console.log(
              member.product
            );

            console.log(match);
          }

          // ================================================
          // AVG SCORE
          // ================================================

          const avgScore =

            totalScore /
            comparisons;

          // ================================================
          // BEST GROUP
          // ================================================

          if (

            avgScore >
            bestScore &&

            avgScore >=
            MATCH_THRESHOLD

          ) {

            bestScore =
              avgScore;

            bestGroup =
              group;
          }
        }

        // ==================================================
        // ADD TO GROUP
        // ==================================================

        if (bestGroup) {

          bestGroup.push(
            product
          );
        }

        else {

          productGroups.push([
            product
          ]);
        }
      }
    }
  }

  // ==========================================================
  // BUILD COMPARISONS
  // ==========================================================

  const comparisons = [];

  for (const group of productGroups) {

    const uniquePlatforms =

      [...new Set(

        group.map(
          item =>
            item.platform
        )
      )];

    // ========================================================
    // REQUIRE MULTIPLE PLATFORMS
    // ========================================================

    if (

      uniquePlatforms.length < 2

    ) {

      continue;
    }

    // ========================================================
    // CHEAPEST
    // ========================================================

    const cheapest =

      group.reduce(

        (min, item) =>

          item.price < min.price

            ? item

            : min
      );

    const referenceProduct =
      group[0];

    // ========================================================
    // PLATFORM PRICES
    // ========================================================

    const platformPrices = {};

    for (const product of group) {

      if (

        !platformPrices[
          product.platform
        ]

      ) {

        platformPrices[
          product.platform
        ] = [];
      }

      const exists =

        platformPrices[
          product.platform
        ].some(

          item =>

            item.product ===
            product.product
        );

      if (exists) {

        continue;
      }

      platformPrices[
        product.platform
      ].push({

        product:
          product.product,

        image:
          product.image,

        price:
          product.price,

        mrp:
          product.mrp,

        quantity:

          product.quantity ||

          product.attributes
            .quantity,

        unit:

          product.unit ||

          product.attributes
            .unit,

        barcode:
          product.barcode
      });
    }

    // ========================================================
    // FINAL OBJECT
    // ========================================================

    comparisons.push({

      productName:

        referenceProduct.product,

      normalizedName:

        referenceProduct
          .normalizedName,

      category:

        referenceProduct
          .attributes
          .category,

      brand:

        referenceProduct
          .attributes
          .brand,

      flavor:

        referenceProduct
          .attributes
          .flavor,

      quantity:

        referenceProduct
          .attributes
          .quantity,

      unit:

        referenceProduct
          .attributes
          .unit,

      barcode:
        referenceProduct
          .barcode,

      weightInGrams:

        referenceProduct
          .attributes
          .weightInGrams,

      platforms:
        uniquePlatforms,

      cheapestPlatform:

        cheapest.platform,

      cheapestPrice:

        cheapest.price,

      totalPlatforms:

        uniquePlatforms.length,

      platformPrices,

      products:
        group
    });
  }

  // ==========================================================
  // SORT
  // ==========================================================

  comparisons.sort(

    (a, b) =>

      b.totalPlatforms -
      a.totalPlatforms
  );

  // ==========================================================
  // DEBUG FINAL
  // ==========================================================

  console.log(
    '\n======================'
  );

  console.log(
    'FINAL COMPARISONS'
  );

  console.log(
    '======================'
  );

  console.log(
    comparisons.length
  );

  return comparisons;
}