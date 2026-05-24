// services/similarity.js

// ========================================
// COSINE SIMILARITY
// ========================================

export function calculateSimilarity(

  embeddingA,

  embeddingB

) {

  // ========================================
  // VALIDATION
  // ========================================

  if (

    !embeddingA ||

    !embeddingB ||

    !Array.isArray(embeddingA) ||

    !Array.isArray(embeddingB)

  ) {

    return 0;
  }

  // ========================================
  // SAME VECTOR SIZE REQUIRED
  // ========================================

  if (

    embeddingA.length !==
    embeddingB.length

  ) {

    return 0;
  }

  // ========================================
  // DOT PRODUCT
  // ========================================

  let dotProduct = 0;

  // ========================================
  // MAGNITUDES
  // ========================================

  let magnitudeA = 0;

  let magnitudeB = 0;

  // ========================================
  // LOOP THROUGH VECTOR
  // ========================================

  for (

    let i = 0;

    i < embeddingA.length;

    i++

  ) {

    // ========================================
    // DOT PRODUCT
    // ========================================

    dotProduct +=

      embeddingA[i] *
      embeddingB[i];

    // ========================================
    // VECTOR MAGNITUDE
    // ========================================

    magnitudeA +=

      embeddingA[i] *
      embeddingA[i];

    magnitudeB +=

      embeddingB[i] *
      embeddingB[i];
  }

  // ========================================
  // SQRT MAGNITUDES
  // ========================================

  magnitudeA =
    Math.sqrt(magnitudeA);

  magnitudeB =
    Math.sqrt(magnitudeB);

  // ========================================
  // DIVISION SAFETY
  // ========================================

  if (

    magnitudeA === 0 ||

    magnitudeB === 0

  ) {

    return 0;
  }

  // ========================================
  // COSINE SIMILARITY
  // ========================================

  const similarity =

    dotProduct /

    (
      magnitudeA *
      magnitudeB
    );

  // ========================================
  // DEBUG LOG
  // ========================================

  console.log(
    "\n======================"
  );

  console.log(
    "EMBEDDING SIMILARITY"
  );

  console.log(
    "======================"
  );

  console.log(
    similarity
  );

  return similarity;
}