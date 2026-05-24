// services/compareProducts.js

import { normalizeProducts } from './normalizeProducts.js';
import { calculateSimilarity } from './similarity.js';

// ============================================================
// WEIGHTED MATCH SCORE
//
// Instead of hard-gating on brand/flavor/weight individually,
// we compute a 0–1 score and reject only below a single
// threshold. This survives missing attributes and imperfect
// brand extraction.
//
// Weights (must sum to 1.0):
//   embedding similarity  0.50  (semantic meaning)
//   brand match           0.20  (same brand → likely same product)
//   weight match          0.20  (same pack size → same SKU)
//   flavor match          0.10  (flavor variant guard)
// ============================================================

const WEIGHTS = {
  similarity: 0.50,
  brand:      0.20,
  weight:     0.20,
  flavor:     0.10,
};

// How close two weights must be (in grams) to count as matching.
// 20 % of the larger value, capped at 200 g — handles rounding
// differences between platforms without being too loose.
const WEIGHT_TOLERANCE_RATIO = 0.20;
const WEIGHT_TOLERANCE_MAX_G  = 200;

// Products whose combined score falls below this are NOT grouped.
const MATCH_THRESHOLD = 0.55;

// Absolute floor on embedding similarity — if the texts are
// semantically unrelated, skip the rest immediately.
const SIMILARITY_FLOOR = 0.35;

function weightedMatchScore(a, b) {
  // ── Embedding similarity ──────────────────────────────────
  const similarityScore = calculateSimilarity(a.embedding, b.embedding);

  // Fast-reject: completely unrelated products
  if (similarityScore < SIMILARITY_FLOOR) {
    return { score: 0, similarityScore, debug: 'similarity_floor_reject' };
  }

  // ── Category gate ─────────────────────────────────────────
  // Only hard-reject when BOTH categories are known and differ.
  // If either is 'other' (unknown), we fall through to the score.
  const catA = a.attributes.category;
  const catB = b.attributes.category;
  if (catA !== 'other' && catB !== 'other' && catA !== catB) {
    return { score: 0, similarityScore, debug: 'category_mismatch' };
  }

  // ── Brand component (0 or 1) ──────────────────────────────
  // Missing brand on either side → neutral (0.5), not a penalty.
  let brandScore = 0.5;
  if (a.attributes.brand && b.attributes.brand) {
    brandScore = a.attributes.brand === b.attributes.brand ? 1 : 0;
  }

  // ── Weight component (0–1 continuous) ────────────────────
  // Missing weight on either side → neutral (0.5).
  let weightScore = 0.5;
  const wA = a.attributes.weightInGrams;
  const wB = b.attributes.weightInGrams;
  if (wA && wB) {
    const diff      = Math.abs(wA - wB);
    const tolerance = Math.min(Math.max(wA, wB) * WEIGHT_TOLERANCE_RATIO, WEIGHT_TOLERANCE_MAX_G);
    // Linearly taper from 1 (identical) to 0 (2× tolerance apart)
    weightScore = Math.max(0, 1 - diff / (2 * tolerance));
  }

  // ── Flavor component (0 or 1) ────────────────────────────
  // Missing flavor on either side → neutral (0.5).
  const flavorA = a.attributes.flavor || [];
  const flavorB = b.attributes.flavor || [];
  let flavorScore = 0.5;
  if (flavorA.length > 0 && flavorB.length > 0) {
    flavorScore = flavorA.some(f => flavorB.includes(f)) ? 1 : 0;
  }

  // ── Weighted total ────────────────────────────────────────
  const score =
    similarityScore * WEIGHTS.similarity +
    brandScore      * WEIGHTS.brand      +
    weightScore     * WEIGHTS.weight     +
    flavorScore     * WEIGHTS.flavor;

  return { score, similarityScore, brandScore, weightScore, flavorScore };
}

// ============================================================
// COMPARE PRODUCTS
// ============================================================

export async function compareProducts(allProducts) {
  const normalizedProducts = await normalizeProducts(allProducts);

  const productGroups = [];

  for (const product of normalizedProducts) {
    let bestGroup  = null;
    let bestScore  = -1;

    // ── Find the best-scoring existing group ─────────────────
    // Compare against EVERY member of every group, not just [0].
    // Take the group whose AVERAGE score against the new product
    // is highest — prevents a single rogue member from hijacking.
    for (const group of productGroups) {
      let groupScoreSum = 0;
      let groupScoreCount = 0;

      for (const member of group) {
        const { score } = weightedMatchScore(product, member);

        // Debug log — remove in production
        console.log('\n======================');
        console.log('MATCH CHECK');
        console.log('======================');
        console.log(product.product, '↔', member.product);
        console.log(weightedMatchScore(product, member));

        groupScoreSum += score;
        groupScoreCount++;
      }

      const avgScore = groupScoreSum / groupScoreCount;

      if (avgScore > bestScore && avgScore >= MATCH_THRESHOLD) {
        bestScore = avgScore;
        bestGroup = group;
      }
    }

    if (bestGroup) {
      bestGroup.push(product);
    } else {
      productGroups.push([product]);
    }
  }

  // ── Build comparison objects ──────────────────────────────
  const comparisons = [];

  for (const group of productGroups) {
    const uniquePlatforms = [...new Set(group.map(item => item.platform))];

    // Only surface groups that appear on at least two platforms
    if (uniquePlatforms.length < 2) continue;

    const cheapest         = group.reduce((min, item) => item.price < min.price ? item : min);
    const referenceProduct = group[0];

    const platformPrices = {};

    for (const product of group) {
      if (!platformPrices[product.platform]) {
        platformPrices[product.platform] = [];
      }

      const alreadyExists = platformPrices[product.platform].some(
        item => item.product === product.product
      );
      if (alreadyExists) continue;

      platformPrices[product.platform].push({
        product:  product.product,
        image:    product.image,
        price:    product.price,
        mrp:      product.mrp,
        quantity: product.quantity  || product.attributes.quantity,
        unit:     product.unit      || product.attributes.unit,
      });
    }

    comparisons.push({
      productName:     referenceProduct.product,
      normalizedName:  referenceProduct.normalizedName,
      category:        referenceProduct.attributes.category,
      brand:           referenceProduct.attributes.brand,
      flavor:          referenceProduct.attributes.flavor,
      quantity:        referenceProduct.attributes.quantity,
      unit:            referenceProduct.attributes.unit,
      weightInGrams:   referenceProduct.attributes.weightInGrams,
      platforms:       uniquePlatforms,
      cheapestPlatform: cheapest.platform,
      cheapestPrice:   cheapest.price,
      totalPlatforms:  uniquePlatforms.length,
      platformPrices,
      products:        group,
    });
  }

  comparisons.sort((a, b) => b.totalPlatforms - a.totalPlatforms);

  console.log('\n======================');
  console.log('FINAL COMPARISONS:', comparisons.length);
  console.log('======================');

  return comparisons;
}
