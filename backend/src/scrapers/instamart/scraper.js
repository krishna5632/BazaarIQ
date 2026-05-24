import { chromium } from 'playwright';

import { INSTAMART_CONFIG } from './constants.js';

import { extractProducts } from './parser.js';

export async function searchInstamart() {

  // =========================
  // LAUNCH BROWSER
  // =========================

  const browser = await chromium.launch({

    headless: false,

    slowMo: 300
  });

  // =========================
  // CONTEXT
  // =========================

  const context = await browser.newContext({

    geolocation:
      INSTAMART_CONFIG.LOCATION,

    permissions: [
      'geolocation'
    ],

    locale: 'en-IN'
  });

  const page = await context.newPage();

  try {

    // =========================
    // OPEN INSTAMART
    // =========================

    console.log(
      '\nOpening Instamart...'
    );

    await page.goto(

      INSTAMART_CONFIG.BASE_URL,

      {

        waitUntil:
          'domcontentloaded',

        timeout: 60000
      }
    );

    console.log(
      'Instamart opened'
    );

    // Wait render
    await page.waitForTimeout(
      5000
    );

    // =========================
    // SET LOCATION
    // =========================

    console.log(
      '\nSetting location...'
    );

    const apiContext =
      context.request;

    const payload = {

      data: {

        lat:
          INSTAMART_CONFIG
            .LOCATION
            .latitude,

        lng:
          INSTAMART_CONFIG
            .LOCATION
            .longitude,

        address:
          INSTAMART_CONFIG
            .LOCATION
            .address,

        addressId: '',

        annotation:
          INSTAMART_CONFIG
            .LOCATION
            .annotation,

        clientId:
          'INSTAMART-APP'
      }
    };

    // Location API
    await apiContext.post(

      'https://www.swiggy.com/api/instamart/home/select-location/v2',

      {

        data: payload
      }
    );

    console.log(
      'Location set successfully'
    );

    // Wait cookies/session
    await page.waitForTimeout(
      8000
    );

    // =========================
    // CAPTURE STORE IDS
    // =========================

    let storeId = '';
    let primaryStoreId = '';
    let secondaryStoreId = '';

    // Capture APIs
    page.on(
      'response',
      async (response) => {

        try {

          const url =
            response.url();

          // =========================
          // HOME API
          // =========================

          if (

            url.includes(
              '/api/instamart/home/v2'
            )

          ) {

            console.log(
              '\nHOME API FOUND'
            );

            console.log(url);

            // Extract params
            const parsedUrl =
              new URL(url);

            storeId =
              parsedUrl.searchParams.get(
                'storeId'
              ) || '';

            primaryStoreId =
              parsedUrl.searchParams.get(
                'primaryStoreId'
              ) || '';

            secondaryStoreId =
              parsedUrl.searchParams.get(
                'secondaryStoreId'
              ) || '';

            console.log(
              '\nSTORE IDS:\n'
            );

            console.log({

              storeId,
              primaryStoreId,
              secondaryStoreId
            });
          }

          // =========================
          // SEARCH API
          // =========================

          if (

            url.includes(
              '/api/instamart/search/v2'
            )

          ) {

            console.log(
              '\n======================'
            );

            console.log(
              'REAL SEARCH RESPONSE FOUND'
            );

            console.log(
              '======================'
            );

            const data =
              await response.json();

            extractProducts(data);
          }

        } catch (err) {

          console.log(
            'Response parsing error'
          );
        }
      }
    );

    // Reload homepage to trigger APIs
    await page.reload({

      waitUntil:
        'domcontentloaded'
    });

    // Wait homepage APIs
    await page.waitForTimeout(
      10000
    );

    // =========================
    // VALIDATE STORE IDS
    // =========================

    if (!storeId) {

      console.log(
        '\nStore ID not found'
      );

      await browser.close();

      return [];
    }

    // =========================
    // OPEN SEARCH PAGE
    // =========================

    const searchPageUrl =

      `https://www.swiggy.com/instamart/search?query=${INSTAMART_CONFIG.DEFAULT_PRODUCT}&storeId=${storeId}&primaryStoreId=${primaryStoreId}&secondaryStoreId=${secondaryStoreId}`;

    console.log(
      '\nOpening search page...\n'
    );

    console.log(
      searchPageUrl
    );

    await page.goto(

      searchPageUrl,

      {

        waitUntil:
          'domcontentloaded'
      }
    );

    // Wait search APIs
    await page.waitForTimeout(
      15000
    );

    console.log(
      '\n======================'
    );

    console.log(
      'INSTAMART EXTRACTION COMPLETED'
    );

    console.log(
      '======================'
    );

    return [];

  } catch (error) {

    console.error(

      '\nInstamart scraper error:\n',

      error
    );

    return [];

  } finally {

    await browser.close();
  }
}