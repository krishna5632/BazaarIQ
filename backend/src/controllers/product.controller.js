import {

  searchBlinkit

} from "../scrapers/blinkit/scraper.js";

import {

  searchZepto

} from "../scrapers/zepto/scraper.js";

import {

  compareProducts

} from "../services/compareProducts.js";

// =========================
// CONTROLLER
// =========================

const compare = async (
  req,
  res
) => {

  try {

    // =========================
    // GET FRONTEND DATA
    // =========================

    const {

      product,

      latitude,

      longitude,

      address

    } = req.body;


  

    console.log(
      "\n======================"
    );

    console.log(
      "SEARCH REQUEST"
    );

    console.log(
      "======================"
    );

    console.log({

      product,

      latitude,

      longitude,

      address
    });

    // =========================
    // COMMON PAYLOAD
    // =========================

    const latitudeValue = Number(latitude);
    const longitudeValue = Number(longitude);

    if (
      Number.isNaN(latitudeValue) ||
      Number.isNaN(longitudeValue)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid location coordinates. Latitude and longitude must be numeric.'
      });
    }

    const payload = {
      product,
  
        latitude: latitudeValue,
        longitude: longitudeValue,
        address,
   
    };

    console.log(
      "\nFetching products...\n"
    );

    // =========================
    // FETCH PRODUCTS PARALLEL
    // =========================

    const results =
      await Promise.allSettled([

        searchBlinkit(
          payload
        ),

        searchZepto(
          payload
        )
      ]);

    // =========================
    // HANDLE RESULTS
    // =========================

    const blinkitProducts =

      results[0].status ===
      "fulfilled"

        ? results[0].value

        : [];

    const zeptoProducts =

      results[1].status ===
      "fulfilled"

        ? results[1].value

        : [];

    // =========================
    // ERROR LOGS
    // =========================

    if (

      results[0].status ===
      "rejected"

    ) {

      console.error(

        "Blinkit scraper failed:",

        results[0].reason
      );
    }

    if (

      results[1].status ===
      "rejected"

    ) {

      console.error(

        "Zepto scraper failed:",

        results[1].reason
      );
    }

    // =========================
    // MERGE PRODUCTS
    // =========================

    const allProducts = [

      ...blinkitProducts,

      ...zeptoProducts
    ];

    console.log(
      'SCRAPED PRODUCTS',
      {
        blinkit: blinkitProducts.length,
        zepto: zeptoProducts.length,
        total: allProducts.length,
      }
    );

    // =========================
    // COMPARE PRODUCTS
    // =========================

    const comparisons =
      await compareProducts(
        allProducts
      );

    console.log(
      "\n======================"
    );

    console.log(
      "FINAL COMPARISON"
    );

    console.log(
      "======================\n"
    );

    console.log(
      `Total Comparisons: ${comparisons.length}`
    );

    // =========================
    // SEND RESPONSE
    // =========================

    return res.status(200).json({

      success: true,

      totalProducts:
        allProducts.length,

      totalComparisons:
        comparisons.length,

      products:
        allProducts,

      comparisons
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      success: false,

      message:
        error.message
    });
  }
};

export {

  compare
};