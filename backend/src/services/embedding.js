// services/embedding.js

import {
  pipeline,
  env
} from "@xenova/transformers";

// ============================================================
// TRANSFORMERS CONFIG
// ============================================================

// Disable remote telemetry
env.allowRemoteModels = true;

// Use local cache
env.useBrowserCache = false;

// ============================================================
// GLOBAL MODEL
// ============================================================

let extractor = null;

// ============================================================
// EMBEDDING CACHE
// ============================================================

const embeddingCache =
  new Map();

// ============================================================
// MODEL NAME
// ============================================================

const MODEL_NAME =
  "Xenova/all-MiniLM-L6-v2";

// ============================================================
// LOAD MODEL
// ============================================================

export async function loadModel() {

  // ==========================================================
  // CACHE HIT
  // ==========================================================

  if (extractor) {

    return extractor;
  }

  // ==========================================================
  // MODEL LOADING
  // ==========================================================

  console.log(
    "\n======================"
  );

  console.log(
    "LOADING EMBEDDING MODEL"
  );

  console.log(
    "======================"
  );

  console.log(
    MODEL_NAME
  );

  const startTime =
    Date.now();

  try {

    extractor = await pipeline(

      "feature-extraction",

      MODEL_NAME
    );

    const loadTime =

      (
        (Date.now() - startTime) /
        1000
      ).toFixed(2);

    console.log(
      `MODEL LOADED IN ${loadTime}s`
    );

    return extractor;

  } catch (error) {

    console.error(
      "\nMODEL LOAD ERROR:"
    );

    console.error(error);

    throw error;
  }
}

// ============================================================
// CLEAN INPUT TEXT
// ============================================================

function cleanText(text) {

  return text

    .toLowerCase()

    .replace(
      /[^\w\s]/g,
      " "
    )

    .replace(
      /\s+/g,
      " "
    )

    .trim();
}

// ============================================================
// GENERATE EMBEDDING
// ============================================================

export async function generateEmbedding(text) {

  // ==========================================================
  // VALIDATION
  // ==========================================================

  if (

    !text ||

    typeof text !==
    "string"

  ) {

    return null;
  }

  // ==========================================================
  // CLEAN TEXT
  // ==========================================================

  const cleanedText =
    cleanText(text);

  // ==========================================================
  // EMPTY CHECK
  // ==========================================================

  if (!cleanedText) {

    return null;
  }

  // ==========================================================
  // CACHE HIT
  // ==========================================================

  if (

    embeddingCache.has(
      cleanedText
    )

  ) {

    console.log(
      `EMBEDDING CACHE HIT: ${cleanedText}`
    );

    return embeddingCache.get(
      cleanedText
    );
  }

  // ==========================================================
  // LOAD MODEL
  // ==========================================================

  const model =
    await loadModel();

  // ==========================================================
  // GENERATE EMBEDDING
  // ==========================================================

  try {

    const startTime =
      Date.now();

    const output =
      await model(

        cleanedText,

        {

          pooling: "mean",

          normalize: true
        }
      );

    // ========================================================
    // CONVERT TO ARRAY
    // ========================================================

    const embedding =

      Array.from(
        output.data
      );

    // ========================================================
    // STORE CACHE
    // ========================================================

    embeddingCache.set(

      cleanedText,

      embedding
    );

    // ========================================================
    // DEBUG
    // ========================================================

    const executionTime =

      (
        (Date.now() - startTime) /
        1000
      ).toFixed(2);

    console.log(
      "\n======================"
    );

    console.log(
      "EMBEDDING GENERATED"
    );

    console.log(
      "======================"
    );

    console.log({

      text:
        cleanedText,

      dimensions:
        embedding.length,

      executionTime:
        `${executionTime}s`
    });

    return embedding;

  } catch (error) {

    console.error(
      "\nEMBEDDING ERROR:"
    );

    console.error({

      text:
        cleanedText,

      error:
        error.message
    });

    return null;
  }
}

// ============================================================
// BATCH EMBEDDINGS
// ============================================================

export async function generateBatchEmbeddings(texts = []) {

  // ==========================================================
  // VALIDATION
  // ==========================================================

  if (

    !Array.isArray(texts) ||

    texts.length === 0

  ) {

    return [];
  }

  // ==========================================================
  // UNIQUE TEXTS
  // ==========================================================

  const uniqueTexts =

    [...new Set(

      texts.map(
        text =>
          cleanText(text)
      )
    )];

  console.log(
    "\n======================"
  );

  console.log(
    "BATCH EMBEDDINGS"
  );

  console.log(
    "======================"
  );

  console.log({

    totalTexts:
      texts.length,

    uniqueTexts:
      uniqueTexts.length
  });

  // ==========================================================
  // GENERATE EMBEDDINGS
  // ==========================================================

  const embeddings =
    [];

  for (const text of uniqueTexts) {

    const embedding =

      await generateEmbedding(
        text
      );

    embeddings.push({

      text,

      embedding
    });
  }

  return embeddings;
}

// ============================================================
// CACHE SIZE
// ============================================================

export function getEmbeddingCacheSize() {

  return embeddingCache.size;
}

// ============================================================
// CLEAR CACHE
// ============================================================

export function clearEmbeddingCache() {

  embeddingCache.clear();

  console.log(
    "Embedding cache cleared"
  );
}