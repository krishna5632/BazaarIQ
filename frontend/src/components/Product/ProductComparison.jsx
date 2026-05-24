// components/Product/ProductComparison.jsx

import React from "react";

import {
  BadgeIndianRupee,
  Package,
  ShoppingBag,
} from "lucide-react";

const platformStyles = {

  Blinkit:
    "bg-yellow-100 text-yellow-700 border-yellow-200",

  Zepto:
    "bg-purple-100 text-purple-700 border-purple-200",

  Instamart:
    "bg-orange-100 text-orange-700 border-orange-200",

  Amazon:
    "bg-blue-100 text-blue-700 border-blue-200",
};

// ========================================
// PLATFORM LOGOS
// ========================================

const platformLogos = {

  Blinkit:
    "https://cdn-icons-png.flaticon.com/512/9018/9018731.png",

  Zepto:
    "https://play-lh.googleusercontent.com/1pm0X8Kc5p2E9z7Rk6VwBEm90LkAMPxQqvYXvyfZ87Z84qxd6QbaO5SpM90iwaCb4w",

  Instamart:
    "https://cdn.brandfetch.io/id6KXl9n6h/theme/dark/logo.svg?c=1dxbfHSJFAPEGdCLU4o5B",

  Amazon:
    "https://cdn-icons-png.flaticon.com/512/5968/5968870.png",
};

const ProductComparison = ({
  products = [],
}) => {

  return (

    <div
      className="
        max-w-7xl
        mx-auto
        px-4
        py-10
      "
    >

      {/* ========================================
          HEADER
      ======================================== */}

      <div
        className="
          flex
          items-center
          justify-between
          mb-8
        "
      >

        <div>

          <h1
            className="
              text-3xl
              font-black
              text-[#0b1020]
            "
          >
            Product Comparison
          </h1>

          <p
            className="
              text-gray-500
              mt-1
            "
          >
            Compare prices across
            multiple platforms
          </p>

        </div>

        <div
          className="
            hidden md:flex
            items-center
            gap-2
            bg-lime-100
            text-lime-700
            px-4
            py-2
            rounded-2xl
            font-semibold
          "
        >

          <ShoppingBag size={18} />

          <span>
            {products.length} Products
          </span>

        </div>
      </div>

      {/* ========================================
          GRID
      ======================================== */}

      <div
        className="
          grid
          grid-cols-1
          sm:grid-cols-2
          lg:grid-cols-3
          xl:grid-cols-4
          gap-6
        "
      >

        {

          products.map(

            (item, index) => {

              const image =
                item.products?.[0]
                  ?.image;

              // ========================================
              // MAX PRICE
              // ========================================

              const allPrices =
                item.products?.map(
                  (p) => p.price
                ) || [];

              const maxPrice =
                Math.max(...allPrices);

              const savings =
                maxPrice -
                item.cheapestPrice;

              return (

                <div

                  key={index}

                  className="
                    bg-white
                    rounded-3xl
                    border
                    border-gray-200
                    overflow-hidden
                    hover:shadow-2xl
                    transition-all
                    duration-300
                    hover:-translate-y-1
                  "
                >

                  {/* ========================================
                      IMAGE SECTION
                  ======================================== */}

                  <div
                    className="
                      relative
                      h-[240px]
                      bg-[#f7f7f7]
                      flex
                      items-center
                      justify-center
                      p-5
                    "
                  >

                    {/* SAVING BADGE */}

                    {

                      savings > 0 && (

                        <div
                          className="
                            absolute
                            top-4
                            left-4
                            bg-lime-500
                            text-white
                            text-xs
                            font-bold
                            px-3
                            py-1
                            rounded-full
                          "
                        >

                          Save ₹{savings}

                        </div>
                      )
                    }

                    {/* PRODUCT IMAGE */}

                    <img
                      src={image}
                      alt={item.productName}
                      className="
                        h-full
                        object-contain
                        hover:scale-105
                        transition-all
                        duration-300
                      "
                    />

                  </div>

                  {/* ========================================
                      CONTENT
                  ======================================== */}

                  <div className="p-5">

                    {/* PRODUCT NAME */}

                    <h2
                      className="
                        text-[17px]
                        font-bold
                        text-[#0b1020]
                        leading-snug
                        line-clamp-2
                        min-h-[52px]
                      "
                    >
                      {item.productName}
                    </h2>

                    {/* QUANTITY */}

                    <div
                      className="
                        mt-3
                        flex
                        items-center
                        gap-2
                        text-sm
                        text-gray-500
                      "
                    >

                      <Package
                        size={15}
                      />

                      <span>
                        {item.quantity}
                        {item.unit}
                      </span>

                    </div>

                    {/* ========================================
                        CHEAPEST PRICE
                    ======================================== */}

                    <div
                      className="
                        mt-5
                        flex
                        items-center
                        justify-between
                      "
                    >

                      {/* LEFT */}

                      <div>

                        <p
                          className="
                            text-xs
                            text-gray-400
                            font-medium
                          "
                        >
                          Cheapest Price
                        </p>

                        <div
                          className="
                            flex
                            items-center
                            gap-1
                            mt-1
                          "
                        >

                          <BadgeIndianRupee
                            size={20}
                            className="
                              text-lime-600
                            "
                          />

                          <span
                            className="
                              text-3xl
                              font-black
                              text-lime-600
                            "
                          >
                            {
                              item.cheapestPrice
                            }
                          </span>

                        </div>
                      </div>

                      {/* RIGHT */}

                      <div
                        className={`
                          px-3
                          py-2
                          rounded-2xl
                          border
                          text-sm
                          font-semibold

                          ${
                            platformStyles[
                              item.cheapestPlatform
                            ]
                          }
                        `}
                      >

                        {
                          item.cheapestPlatform
                        }

                      </div>
                    </div>

                    {/* ========================================
                        PLATFORM PRICE BADGES
                    ======================================== */}

                    <div className="mt-6">

                      <div
                        className="
                          flex
                          flex-wrap
                          gap-3
                        "
                      >

                        {

                          Object.entries(
                            item.platformPrices || {}
                          ).map(

                            ([platform,
                              products]) => {

                              // ========================================
                              // CHEAPEST PRODUCT
                              // ========================================

                              const cheapest =
                                products.reduce(

                                  (
                                    min,
                                    current
                                  ) =>

                                    current.price <
                                    min.price

                                      ? current

                                      : min
                                );

                              return (

                                <div

                                  key={platform}

                                  className="
                                    relative
                                    flex
                                    items-center
                                    gap-3
                                    bg-[#f5f5f5]
                                    rounded-2xl
                                    px-4
                                    py-3
                                    border
                                    border-gray-200
                                    min-w-[145px]
                                  "
                                >

                                  {/* LOWEST BADGE */}

                                  {

                                    platform ===
                                    item.cheapestPlatform && (

                                      <div
                                        className="
                                          absolute
                                          -top-2
                                          left-2
                                          bg-lime-500
                                          text-white
                                          text-[10px]
                                          font-bold
                                          px-2
                                          py-[2px]
                                          rounded-full
                                        "
                                      >
                                        LOWEST
                                      </div>
                                    )
                                  }

                                  {/* PLATFORM LOGO */}

                                  <div
                                    className="
                                      w-12
                                      h-12
                                      rounded-full
                                      bg-white
                                      flex
                                      items-center
                                      justify-center
                                      overflow-hidden
                                      border
                                      border-gray-100
                                      shrink-0
                                    "
                                  >

                                    <img
                                      src={
                                        platformLogos[
                                          platform
                                        ]
                                      }
                                      alt={
                                        platform
                                      }
                                      className="
                                        w-8
                                        h-8
                                        object-contain
                                      "
                                    />

                                  </div>

                                  {/* PRICE */}

                                  <div>

                                    <p
                                      className="
                                        text-[11px]
                                        text-gray-500
                                        font-medium
                                      "
                                    >
                                      {platform}
                                    </p>

                                    <p
                                      className="
                                        text-2xl
                                        font-black
                                        text-[#0b1020]
                                        leading-none
                                        mt-1
                                      "
                                    >
                                      ₹
                                      {
                                        cheapest.price
                                      }
                                    </p>

                                  </div>

                                </div>
                              );
                            }
                          )
                        }

                      </div>
                    </div>

                    {/* ========================================
                        FOOTER BUTTON
                    ======================================== */}

                    <button
                      className="
                        mt-6
                        w-full
                        h-[52px]
                        rounded-2xl
                        bg-[#0b1020]
                        text-white
                        font-semibold
                        hover:bg-black
                        transition-all
                      "
                    >

                      View Details

                    </button>

                  </div>
                </div>
              );
            }
          )
        }
      </div>
    </div>
  );
};

export default ProductComparison;