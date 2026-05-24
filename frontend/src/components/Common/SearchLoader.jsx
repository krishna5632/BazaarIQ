import React from "react";

import {
  Loader2,
  Search,
  ShoppingBag,
} from "lucide-react";

const SearchLoader = ({ searchValue }) => {

  return (

    <div
      className="
        fixed inset-0
        z-[999]
        bg-black/40
        backdrop-blur-sm
        flex items-center
        justify-center
      "
    >

      <div
        className="
          bg-white
          w-[90%]
          max-w-md
          rounded-3xl
          p-8
          shadow-2xl
          text-center
        "
      >

        {/* ICON */}

        <div
          className="
            w-20 h-20
            rounded-full
            bg-lime-100
            flex items-center
            justify-center
            mx-auto
          "
        >

          <Loader2
            size={38}
            className="
              text-lime-600
              animate-spin
            "
          />

        </div>

        {/* TITLE */}

        <h2
          className="
            mt-6
            text-2xl
            font-black
            text-[#0b1020]
          "
        >
          Fetching Best Prices
        </h2>

        {/* SEARCH TEXT */}

        <div
          className="
            mt-3
            flex items-center
            justify-center
            gap-2
            text-gray-600
            font-medium
          "
        >

          <Search size={18} />

          <span>
            Searching for "{searchValue}"
          </span>

        </div>

        {/* STEPS */}

        <div
          className="
            mt-8
            space-y-4
            text-left
          "
        >

          <div className="flex items-center gap-3">

            <ShoppingBag
              size={18}
              className="text-lime-600"
            />

            <p className="text-sm text-gray-700">
              Fetching products from Blinkit
            </p>

          </div>

          <div className="flex items-center gap-3">

            <ShoppingBag
              size={18}
              className="text-purple-600"
            />

            <p className="text-sm text-gray-700">
              Comparing Zepto prices
            </p>

          </div>

          <div className="flex items-center gap-3">

            <ShoppingBag
              size={18}
              className="text-orange-600"
            />

            <p className="text-sm text-gray-700">
              Finding cheapest deals
            </p>

          </div>

        </div>

        {/* FOOTER */}

        <p
          className="
            mt-8
            text-xs
            text-gray-400
          "
        >
          This may take few seconds...
        </p>

      </div>
    </div>
  );
};

export default SearchLoader;