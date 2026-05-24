// src/scrapers/blinkit/scraper.js

import { chromium }
from "playwright";

import { BLINKIT_CONFIG }
from "./constants.js";

import { extractProducts }
from "./parser.js";

export async function searchBlinkit(payload = {}) {

  // ========================================
  // STORE PRODUCTS
  // ========================================

  const allProducts = [];

  // ========================================
  // DEDUPLICATION
  // ========================================

  const productMap =
    new Map();

  // ========================================
  // SEARCH KEYWORD
  // ========================================

  const searchKeyword =

    (
      payload.product ||

      BLINKIT_CONFIG.DEFAULT_PRODUCT
    )

      .toLowerCase()
      .trim();

  // ========================================
  // SEARCH TOKENS
  // ========================================

  const searchTokens =

    searchKeyword

      .replace(/[^\w\s]/g, "")

      .split(/\s+/)

      .filter(Boolean);

  // ========================================
  // SCROLL TRACKING
  // ========================================

  let noNewProductsCount = 0;

  let previousProductCount = 0;

  let stopScrolling = false;

  let lastRelevantCount = 0;

  // ========================================
  // LOCATION PAYLOAD
  // ========================================

  const locationPayload = {

    latitude:
      payload.latitude ||
      BLINKIT_CONFIG.LOCATION.latitude,

    longitude:
      payload.longitude ||
      BLINKIT_CONFIG.LOCATION.longitude,

    address:
      payload.address ||
      BLINKIT_CONFIG.LOCATION.address,
  };

  // ========================================
  // PARSE GEOLOCATION
  // ========================================

  const latitude =
    parseFloat(
      locationPayload.latitude
    );

  const longitude =
    parseFloat(
      locationPayload.longitude
    );

  // ========================================
  // VALIDATE GEOLOCATION
  // ========================================

  if (

    Number.isNaN(latitude) ||

    Number.isNaN(longitude)

  ) {

    throw new Error(

      `Invalid geolocation values:
      
      latitude=${locationPayload.latitude}
      
      longitude=${locationPayload.longitude}`
    );
  }

  console.log(
    "\n======================"
  );

  console.log(
    "BLINKIT GEOLOCATION"
  );

  console.log(
    "======================"
  );

  console.log({

    latitude,
    longitude,

    latitudeType:
      typeof latitude,

    longitudeType:
      typeof longitude,

    address:
      locationPayload.address,
  });

  // ========================================
  // LAUNCH BROWSER
  // ========================================

  const browser =
    await chromium.launch({

      headless: false,

      slowMo: 300,
    });

  // ========================================
  // CONTEXT
  // ========================================

  const context =
    await browser.newContext({

      geolocation: {
        latitude,
        longitude,
      },

      permissions: [
        "geolocation"
      ],

      locale: "en-IN",
    });

  // ========================================
  // PAGE
  // ========================================

  const page =
    await context.newPage();

  // ========================================
  // RESPONSE INTERCEPTION
  // ========================================

  page.on(
    "response",

    async (response) => {

      try {

        const url =
          response.url();

        const contentType =
          response.headers()[
            "content-type"
          ];

        // ========================================
        // ONLY JSON
        // ========================================

        if (

          !contentType ||

          !contentType.includes(
            "application/json"
          )

        ) {

          return;
        }

        // ========================================
        // PRODUCT APIs
        // ========================================

        if (

          url.includes("/search") ||

          url.includes("/listing") ||

          url.includes("/product")

        ) {

          console.log(
            "\n======================"
          );

          console.log(
            "API Response:",
            url
          );

          console.log(
            "======================"
          );

          let data;

          try {

            data =
              await response.json();

          } catch {

            return;
          }

          // ========================================
          // EXTRACT PRODUCTS
          // ========================================

          const products =
            extractProducts(
              data
            );

          // ========================================
          // FILTER PRODUCTS
          // ========================================

          const relevantProducts =

            products.filter(
              (product) => {

                const productTokens =

                  product.product
                    .toLowerCase()
                    .replace(/[^\w\s]/g, "")
                    .split(/\s+/)
                    .filter(Boolean);

                const matchedTokens =

                  searchTokens.filter(
                    (token) =>

                      productTokens.includes(
                        token
                      )
                  );

                const matchRatio =

                  matchedTokens.length /

                  searchTokens.length;

                return (

                  matchRatio >= 1 &&

                  !productTokens.some(
                    (token) =>

                      token.includes(
                        "shake"
                      )
                  )
                );
              }
            );

          // ========================================
          // STORE PRODUCTS
          // ========================================

          relevantProducts.forEach(
            (product) => {

              const key =

                `${product.product.toLowerCase()}_${product.quantityText || ""}`;

              // ========================================
              // DEDUPLICATION
              // ========================================

              if (

                !productMap.has(
                  key
                )

              ) {

                productMap.set(
                  key,
                  product
                );

                allProducts.push(
                  product
                );

                console.log(
                  product
                );
              }
            }
          );

          console.log(

            `Current Product Count: ${allProducts.length}`
          );
        }

      } catch {

        console.log(
          "JSON Parse Error"
        );
      }
    }
  );

  try {

    // ========================================
    // OPEN BLINKIT
    // ========================================

    console.log(
      "Opening Blinkit..."
    );

    await page.goto(

      BLINKIT_CONFIG.BASE_URL,

      {

        waitUntil:
          "domcontentloaded",

        timeout:
          120000,
      }
    );

    console.log(
      "Blinkit opened"
    );

    // ========================================
    // WAIT INITIAL LOAD
    // ========================================

    await page.waitForTimeout(
      5000
    );

    // ========================================
    // HANDLE LOCATION
    // ========================================

    try {

      console.log(
        "\nHandling location popup..."
      );

      await page.waitForTimeout(
        5000
      );

      // ========================================
      // CLICK LOCATION BAR
      // ========================================

      const locationBar =
        page.locator(
          '[class*="Location"], [class*="location"], header'
        ).first();

      await locationBar.waitFor({

        timeout: 15000,
      });

      await locationBar.click();

      console.log(
        "Location popup opened"
      );

      await page.waitForTimeout(
        4000
      );

      // ========================================
      // LOCATION INPUT
      // ========================================

      const locationInput =

        page.locator(
          'input[placeholder*="Search"], input[type="text"]'
        ).last();

      await locationInput.waitFor({

        timeout: 15000,
      });

      // ========================================
      // CLEAR INPUT
      // ========================================

      await locationInput.fill("");

      // ========================================
      // TYPE LOCATION
      // ========================================

      console.log(
        "Typing location:",
        locationPayload.address
      );

      await locationInput.type(

        locationPayload.address,

        {

          delay: 120,
        }
      );

      // ========================================
      // WAIT SUGGESTIONS
      // ========================================

      await page.waitForTimeout(
        5000
      );

      // ========================================
      // CLICK SUGGESTION
      // ========================================

      const suggestion =

        page.locator(
          '[role="button"], li, div'
        ).filter({

          hasText:

            locationPayload
              .address
              .split(",")[0]

        }).first();

      await suggestion.waitFor({

        timeout: 15000,
      });

      await suggestion.click();

      console.log(
        "Location selected successfully"
      );

      // ========================================
      // WAIT SESSION UPDATE
      // ========================================

      await page.waitForTimeout(
        8000
      );

    } catch (err) {

      console.log(
        "\nLocation selection failed\n"
      );

      console.log(err);
    }

    // ========================================
    // SEARCH URL
    // ========================================

    const searchUrl =

      `${BLINKIT_CONFIG.SEARCH_URL}${encodeURIComponent(
        searchKeyword
      )}`;

    console.log(
      `\nSearching: ${searchKeyword}`
    );

    console.log(
      "\nSEARCH URL:\n"
    );

    console.log(
      searchUrl
    );

    // ========================================
    // OPEN SEARCH PAGE
    // ========================================

    await page.goto(

      searchUrl,

      {

        waitUntil:
          "domcontentloaded",

        timeout:
          120000,
      }
    );

    // ========================================
    // WAIT INITIAL LOAD
    // ========================================

    await page.waitForTimeout(
      5000
    );

    // ========================================
    // SMART SCROLLING
    // ========================================

    console.log(
      "\n======================"
    );

    console.log(
      "STARTING SMART SCROLL"
    );

    console.log(
      "======================\n"
    );

    while (

      noNewProductsCount < 3 &&

      !stopScrolling

    ) {

      // ========================================
      // SCROLL PAGE
      // ========================================

      await page.evaluate(() => {

        window.scrollBy(

          0,

          window.innerHeight * 3
        );
      });

      console.log(
        "Scrolling..."
      );

      // ========================================
      // WAIT API
      // ========================================

      await page.waitForTimeout(
        4000
      );

      // ========================================
      // NO NEW PRODUCTS
      // ========================================

      if (

        allProducts.length ===
        previousProductCount

      ) {

        noNewProductsCount++;

        console.log(

          `No new products (${noNewProductsCount}/3)`
        );

      } else {

        noNewProductsCount = 0;

        previousProductCount =
          allProducts.length;

        console.log(

          `Products found: ${allProducts.length}`
        );
      }

      // ========================================
      // STOP IF NO RELEVANT
      // ========================================

      if (

        allProducts.length ===
        lastRelevantCount

      ) {

        console.log(
          "\nNo more relevant products"
        );

        stopScrolling = true;
      }

      lastRelevantCount =
        allProducts.length;
    }

    // ========================================
    // FINAL OUTPUT
    // ========================================

    console.log(
      "\n======================"
    );

    console.log(
      "PRODUCT EXTRACTION COMPLETED"
    );

    console.log(
      "======================"
    );

    console.log(

      `\nFINAL PRODUCT COUNT: ${allProducts.length}`
    );

    return allProducts;

  } catch (error) {

    console.error(

      "\nBlinkit scraper error:\n",

      error
    );

    return [];

  } finally {

    await browser.close();
  }
}