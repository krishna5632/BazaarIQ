// src/scrapers/zepto/scraper.js

import { chromium }
from "playwright";

import { ZEPTO_CONFIG }
from "./constants.js";

import { extractProducts }
from "./parser.js";

export async function searchZepto(payload = {}) {

  // ========================================
  // STORE PRODUCTS
  // ========================================

  const allProducts = [];

  // ========================================
  // DEDUPLICATION MAP
  // ========================================

  const productMap =
    new Map();

  // ========================================
  // LOCATION PAYLOAD
  // ========================================

  const locationPayload = {

    latitude:
      payload.latitude ||
      ZEPTO_CONFIG.LOCATION.latitude,

    longitude:
      payload.longitude ||
      ZEPTO_CONFIG.LOCATION.longitude,

    address:
      payload.address ||
      ZEPTO_CONFIG.LOCATION.address,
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
    "ZEPTO GEOLOCATION"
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
        // ONLY JSON RESPONSES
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
        // ONLY PRODUCT APIs
        // ========================================

        if (

          url.includes(
            "/search"
          ) ||

          url.includes(
            "/products"
          )

        ) {

          console.log(
            "\n======================"
          );

          console.log(
            "API URL:",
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

            console.log(
              "JSON Parse Error"
            );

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
          // STORE PRODUCTS
          // ========================================

          products.forEach(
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

            `\nTotal Products: ${allProducts.length}`
          );
        }

      } catch (error) {

        console.log(
          "Response Error:",
          error.message
        );
      }
    }
  );

  try {

    // ========================================
    // OPEN WEBSITE
    // ========================================

    console.log(
      "\nOpening Zepto..."
    );

    await page.goto(

      ZEPTO_CONFIG.BASE_URL,

      {

        waitUntil:
          "domcontentloaded",

        timeout:
          120000,
      }
    );

    console.log(
      "Zepto opened"
    );

    await page.waitForTimeout(
      5000
    );

    // ========================================
    // SET LOCATION USING API
    // ========================================

    console.log(
      "\nSetting location using API..."
    );

    const apiContext =
      context.request;

    // ========================================
    // DYNAMIC USER LOCATION
    // ========================================

    const locationUrl =

      `https://bff-gateway.zepto.com/api/v1/user/customer/address/location?latitude=${latitude}&longitude=${longitude}`;

    console.log(
      "\nLOCATION API URL:\n"
    );

    console.log(
      locationUrl
    );

    const locationResponse =

      await apiContext.get(
        locationUrl
      );

    console.log(

      "\nLocation API Status:",

      locationResponse.status()
    );

    // ========================================
    // LOCATION RESPONSE
    // ========================================

    try {

      const locationData =
        await locationResponse.json();

      console.log(
        "\n======================"
      );

      console.log(
        "LOCATION RESPONSE"
      );

      console.log(
        "======================"
      );

      console.log(
        locationData
      );

    } catch {

      console.log(
        "Location JSON Parse Error"
      );
    }

    await page.waitForTimeout(
      3000
    );

    // ========================================
    // SEARCH QUERY
    // ========================================

    const searchQuery =

      payload.product ||

      ZEPTO_CONFIG.DEFAULT_PRODUCT;

    const searchUrl =

      `${ZEPTO_CONFIG.SEARCH_URL}${encodeURIComponent(
        searchQuery
      )}`;

    console.log(
      `\nSearching: ${searchQuery}`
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
    // SMART AUTO SCROLL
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

    let previousCount = 0;

    let stableScrolls = 0;

    const MAX_SCROLLS = 10;

    try {

      for (
        let i = 0;
        i < MAX_SCROLLS;
        i++
      ) {

        console.log(
          `\nScroll Cycle ${i + 1}`
        );

        try {

          // ========================================
          // SCROLL PAGE
          // ========================================

          await page.evaluate(() => {

            window.scrollBy(

              0,

              window.innerHeight * 2
            );
          });

          // ========================================
          // WAIT FOR API RESPONSES
          // ========================================

          await page.waitForTimeout(
            2500
          );

        } catch (scrollError) {

          console.log(
            "Scroll error:",
            scrollError.message
          );

          break;
        }

        console.log(

          `Products Loaded: ${allProducts.length}`
        );

        // ========================================
        // CHECK NEW PRODUCTS
        // ========================================

        if (

          allProducts.length ===
          previousCount

        ) {

          stableScrolls++;

          console.log(

            `No new products (${stableScrolls}/3)`
          );

        } else {

          stableScrolls = 0;
        }

        // ========================================
        // STOP SCROLLING
        // ========================================

        if (
          stableScrolls >= 3
        ) {

          console.log(
            "\nNo more new products"
          );

          break;
        }

        previousCount =
          allProducts.length;
      }

    } catch (error) {

      console.log(
        "Scrolling interrupted:",
        error.message
      );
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

    // ========================================
    // RETURN PRODUCTS
    // ========================================

    return allProducts;

  } catch (error) {

    console.error(

      "\nZepto scraper error:\n",

      error
    );

    return [];

  } finally {

    await browser.close();
  }
}