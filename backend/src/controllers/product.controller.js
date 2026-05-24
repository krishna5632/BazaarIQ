// controllers/product.controller.js

import {

  searchBlinkit

} from "../scrapers/blinkit/scraper.js";

import {

  searchZepto

} from "../scrapers/zepto/scraper.js";

import {

  compareProducts

} from "../services/compareProducts.js";

// ============================================================
// CONTROLLER
// ============================================================

const compare = async (
  req,
  res
) => {

  try {

    // ========================================================
    // GET FRONTEND DATA
    // ========================================================

    const {

      product,

      latitude,

      longitude,

      address

    } = req.body;

    // ========================================================
    // DEBUG REQUEST
    // ========================================================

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

    // ========================================================
    // VALIDATE INPUT
    // ========================================================

    if (!product) {

      return res.status(400).json({

        success: false,

        message:
          "Product query is required"
      });
    }

    // ========================================================
    // PARSE LOCATION
    // ========================================================

    const latitudeValue =
      Number(latitude);

    const longitudeValue =
      Number(longitude);

    // ========================================================
    // LOCATION VALIDATION
    // ========================================================

    if (

      Number.isNaN(latitudeValue) ||

      Number.isNaN(longitudeValue)

    ) {

      return res.status(400).json({

        success: false,

        message:

          "Invalid location coordinates"
      });
    }

    // ========================================================
    // COMMON PAYLOAD
    // ========================================================

    const payload = {

      product:
        product.trim(),

      latitude:
        latitudeValue,

      longitude:
        longitudeValue,

      address
    };

    console.log(
      "\n======================"
    );

    console.log(
      "FETCHING PRODUCTS"
    );

    console.log(
      "======================\n"
    );

    // ========================================================
    // SCRAPE IN PARALLEL
    // ========================================================

    const startTime =
      Date.now();

    const results =
      await Promise.allSettled([

        searchBlinkit(
          payload
        ),

        searchZepto(
          payload
        )
      ]);

    // ========================================================
    // HANDLE RESULTS
    // ========================================================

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

    // ========================================================
    // SCRAPER ERRORS
    // ========================================================

    if (

      results[0].status ===
      "rejected"

    ) {

      console.error(

        "\nBlinkit scraper failed:\n",

        results[0].reason
      );
    }

    if (

      results[1].status ===
      "rejected"

    ) {

      console.error(

        "\nZepto scraper failed:\n",

        results[1].reason
      );
    }

    // ========================================================
    // MERGE PRODUCTS
    // ========================================================

    let allProducts = [

      ...blinkitProducts,

      ...zeptoProducts
    ];

    // ========================================================
    // ATTACH SEARCH QUERY
    // IMPORTANT FOR FILTERING
    // ========================================================

    allProducts =

      allProducts.map(
        item => ({

          ...item,

          searchQuery:
            product.toLowerCase()
        })
      );

    // ========================================================
    // SCRAPER SUMMARY
    // ========================================================

    console.log(
      "\n======================"
    );

    console.log(
      "SCRAPER SUMMARY"
    );

    console.log(
      "======================"
    );

    console.log({

      blinkit:
        blinkitProducts.length,

      zepto:
        zeptoProducts.length,

      total:
        allProducts.length
    });

    // ========================================================
    // EMPTY RESULTS
    // ========================================================

    if (

      allProducts.length === 0

    ) {

      return res.status(200).json({

        success: true,

        totalProducts: 0,

        totalComparisons: 0,

        products: [],

        comparisons: [],

        message:
          "No products found"
      });
    }

    // ========================================================
    // COMPARE PRODUCTS
    // ========================================================

    console.log(
      "\n======================"
    );

    console.log(
      "STARTING AI COMPARISON"
    );

    console.log(
      "======================"
    );

    const comparisons =

      await compareProducts(
        allProducts
      );

    // ========================================================
    // PERFORMANCE
    // ========================================================

    const endTime =
      Date.now();

    const executionTime =

      (
        (endTime - startTime) /
        1000
      ).toFixed(2);

    // ========================================================
    // FINAL SUMMARY
    // ========================================================

    console.log(
      "\n======================"
    );

    console.log(
      "FINAL COMPARISON"
    );

    console.log(
      "======================"
    );

    console.log({

      totalProducts:
        allProducts.length,

      totalComparisons:
        comparisons.length,

      executionTime:
        `${executionTime}s`
    });

    // ========================================================
    // RESPONSE
    // ========================================================

    return res.status(200).json({

      success: true,

      totalProducts:
        allProducts.length,

      totalComparisons:
        comparisons.length,

      executionTime:
        `${executionTime}s`,

      products:
        allProducts,

      comparisons
    });

  } catch (error) {

    // ========================================================
    // SERVER ERROR
    // ========================================================

    console.error(
      "\n======================"
    );

    console.error(
      "SERVER ERROR"
    );

    console.error(
      "======================"
    );

    console.error(error);

    return res.status(500).json({

      success: false,

      message:
        error.message ||

        "Internal server error"
    });
  }
};

// ============================================================
// EXPORT
// ============================================================

export {

  compare
};