// components/Navbar/PublicNavbar.jsx

import React, {
  useEffect,
  useState,
} from "react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  Search,
  ShoppingBag,
  ChevronDown,
  MapPinned,
  User2,
  Loader2,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

import {
  useLocationContext,
} from "../../context/LocationContext.jsx";

import {
  searchProducts,
} from "../../services/product.service";

// ========================================
// SEARCH LOADER COMPONENT
// ========================================

const SearchLoader = ({
  searchValue,
}) => {

  return (

    <div
      className="
        fixed inset-0
        z-[999]
        bg-black/40
        backdrop-blur-sm
        flex items-center
        justify-center
        px-4
      "
    >

      <div
        className="
          bg-white
          w-full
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
            size={40}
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

        {/* SEARCH VALUE */}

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

          <div
            className="
              flex items-center
              gap-3
            "
          >

            <ShoppingBag
              size={18}
              className="
                text-yellow-500
              "
            />

            <p
              className="
                text-sm
                text-gray-700
              "
            >
              Fetching products from Blinkit
            </p>

          </div>

          <div
            className="
              flex items-center
              gap-3
            "
          >

            <ShoppingBag
              size={18}
              className="
                text-purple-500
              "
            />

            <p
              className="
                text-sm
                text-gray-700
              "
            >
              Comparing Zepto prices
            </p>

          </div>

          <div
            className="
              flex items-center
              gap-3
            "
          >

            <ShoppingBag
              size={18}
              className="
                text-orange-500
              "
            />

            <p
              className="
                text-sm
                text-gray-700
              "
            >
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

const Navbar = () => {

  // ========================================
  // NAVIGATE
  // ========================================

  const navigate =
    useNavigate();

  // ========================================
  // LOCATION CONTEXT
  // ========================================

  const {
    location,
    setShowLocationPopup,
  } = useLocationContext();

  // ========================================
  // STATES
  // ========================================

  const [loading,
    setLoading] =
    useState(false);

  const [searchFocused,
    setSearchFocused] =
    useState(false);

  const [searchValue,
    setSearchValue] =
    useState("");

  // ========================================
  // PLACEHOLDERS
  // ========================================

  const placeholders = [
    "Milk",
    "Bread",
    "Rice",
    "Vegetables",
    "Cold Drinks",
    "Eggs",
    "Snacks",
    "Fruits",
  ];

  const [currentPlaceholder,
    setCurrentPlaceholder] =
    useState(0);

  // ========================================
  // ANIMATED PLACEHOLDER
  // ========================================

  useEffect(() => {

    const interval =
      setInterval(() => {

        setCurrentPlaceholder(
          (prev) =>
            (prev + 1) %
            placeholders.length
        );

      }, 2200);

    return () =>
      clearInterval(interval);

  }, []);

  // ========================================
  // HANDLE SEARCH
  // ========================================

  const handleSearch =
    async () => {

      // EMPTY SEARCH

      if (!searchValue.trim()) {
        return;
      }

      // LOCATION REQUIRED

      if (!location) {

        setShowLocationPopup(
          true
        );

        return;
      }

      try {

        setLoading(true);

        // ========================================
        // PAYLOAD
        // ========================================

        const payload = {

          product: searchValue,

          latitude:
            location.latitude,

          longitude:
            location.longitude,

          address:
            location.address,
        };

        console.log(
          "SEARCH PAYLOAD:",
          payload
        );

        // ========================================
        // API CALL
        // ========================================

        const data =
          await searchProducts(
            payload
          );

        console.log(
          "API RESPONSE:",
          data
        );

        // ========================================
        // STORE PRODUCTS
        // ========================================

        localStorage.setItem(

          "products",

          JSON.stringify(
            data.comparisons || []
          )
        );

        // ========================================
        // NAVIGATE
        // ========================================

        navigate("/search");

      } catch (error) {

        console.log(error);

      } finally {

        setLoading(false);
      }
    };

  return (

    <>
      {/* ========================================
          SEARCH LOADER
      ======================================== */}

      {

        loading && (

          <SearchLoader
            searchValue={
              searchValue
            }
          />
        )
      }

      {/* ========================================
          NAVBAR
      ======================================== */}

      <nav
        className="
          fixed top-0 left-0
          w-full
          bg-[#f7f7f7]
          z-50
        "
      >

        <div
          className={`
            mx-auto
            mt-2
            border
            border-gray-200
            bg-white
            h-[74px]
            px-5
            flex items-center
            gap-5
            shadow-[0_2px_10px_rgba(0,0,0,0.03)]
            transition-all
            duration-300

            ${
              searchFocused
                ? "max-w-full rounded-none"
                : "max-w-[1240px] rounded-2xl"
            }
          `}
        >

          {/* ========================================
              LEFT SECTION
          ======================================== */}

          <div
            className="
              flex items-center
              shrink-0
            "
          >

            {/* LOGO */}

            <NavLink
              to="/"
              className={`
                flex items-center
                transition-all
                duration-300

                ${
                  searchFocused
                    ? ""
                    : "pr-6 border-r border-gray-300"
                }
              `}
            >

              <div
                className="
                  flex flex-col
                  leading-none
                "
              >

                <span
                  className="
                    text-[18px]
                    font-extrabold
                    text-yellow-500
                  "
                >
                  Bazaar
                </span>

                <span
                  className="
                    text-[18px]
                    font-extrabold
                    text-lime-500
                    -mt-[2px]
                  "
                >
                  Chowk
                </span>

              </div>
            </NavLink>

            {/* LOCATION */}

            <AnimatePresence>

              {

                !searchFocused && (

                  <motion.button

                    initial={{
                      opacity: 0,
                      x: -20,
                    }}

                    animate={{
                      opacity: 1,
                      x: 0,
                    }}

                    exit={{
                      opacity: 0,
                      x: -20,
                    }}

                    transition={{
                      duration: 0.2,
                    }}

                    onClick={() =>
                      setShowLocationPopup(
                        true
                      )
                    }

                    className="
                      hidden lg:flex
                      flex-col
                      justify-center
                      text-left
                      pl-6
                    "
                  >

                    {/* DELIVERY */}

                    <div
                      className="
                        flex items-center
                        gap-1
                        text-blue-600
                        text-[14px]
                        font-semibold
                      "
                    >

                      <MapPinned
                        size={13}
                        fill="currentColor"
                      />

                      <span>
                        24 Mins Delivery to
                      </span>

                    </div>

                    {/* LOCATION */}

                    <div
                      className="
                        flex items-center
                        gap-1
                        mt-[2px]
                      "
                    >

                      <p
                        className="
                          text-[15px]
                          font-semibold
                          text-blue-600
                          max-w-[180px]
                          truncate
                        "
                      >

                        {
                          location?.address ||
                          "Select Your Location"
                        }

                      </p>

                      <ChevronDown
                        size={15}
                        className="
                          text-gray-500
                        "
                      />

                    </div>
                  </motion.button>
                )
              }
            </AnimatePresence>
          </div>

          {/* ========================================
              SEARCH SECTION
          ======================================== */}

          <div
            className="
              flex-1
              hidden md:flex
              justify-center
            "
          >

            <div
              className={`
                relative
                transition-all
                duration-300

                ${
                  searchFocused
                    ? "w-full"
                    : "w-full max-w-xl"
                }
              `}
            >

              {/* SEARCH ICON */}

              <Search

                onClick={
                  handleSearch
                }

                className="
                  absolute
                  left-5
                  top-1/2
                  -translate-y-1/2
                  text-black
                  cursor-pointer
                "

                size={22}
              />

              {/* INPUT */}

              <input
                type="text"

                value={searchValue}

                disabled={loading}

                onFocus={() => {

                  if (!location) {

                    setShowLocationPopup(
                      true
                    );
                  }

                  setSearchFocused(
                    true
                  );
                }}

                onBlur={() => {

                  if (!searchValue) {

                    setSearchFocused(
                      false
                    );
                  }
                }}

                onChange={(e) =>
                  setSearchValue(
                    e.target.value
                  )
                }

                onKeyDown={(e) => {

                  if (
                    e.key === "Enter"
                  ) {

                    handleSearch();
                  }
                }}

                placeholder=""

                className="
                  w-full
                  h-[56px]
                  rounded-2xl
                  border
                  border-gray-300
                  bg-[#f8f8f8]
                  pl-14
                  pr-5
                  text-[16px]
                  outline-none
                  transition-all
                  focus:bg-white
                  focus:border-gray-400
                  disabled:opacity-60
                "
              />

              {/* ANIMATED PLACEHOLDER */}

              {

                !searchValue && (

                  <div
                    className="
                      absolute
                      left-14
                      top-1/2
                      -translate-y-1/2
                      pointer-events-none
                      text-[15px]
                      text-gray-400
                      flex items-center
                    "
                  >

                    <span>
                      Search for{" "}
                    </span>

                    <AnimatePresence
                      mode="wait"
                    >

                      <motion.span

                        key={
                          placeholders[
                            currentPlaceholder
                          ]
                        }

                        initial={{
                          opacity: 0,
                          y: 8,
                        }}

                        animate={{
                          opacity: 1,
                          y: 0,
                        }}

                        exit={{
                          opacity: 0,
                          y: -8,
                        }}

                        transition={{
                          duration: 0.25,
                        }}

                        className="
                          ml-1
                          text-gray-700
                          font-medium
                        "
                      >

                        {
                          placeholders[
                            currentPlaceholder
                          ]
                        }

                      </motion.span>
                    </AnimatePresence>
                  </div>
                )
              }
            </div>
          </div>

          {/* ========================================
              RIGHT SECTION
          ======================================== */}

          <AnimatePresence>

            {

              !searchFocused && (

                <motion.div

                  initial={{
                    opacity: 0,
                    x: 20,
                  }}

                  animate={{
                    opacity: 1,
                    x: 0,
                  }}

                  exit={{
                    opacity: 0,
                    x: 20,
                  }}

                  transition={{
                    duration: 0.2,
                  }}

                  className="
                    flex items-center
                    gap-4
                    shrink-0
                  "
                >

                  {/* LOGIN */}

                  <NavLink
                    to="/login"
                    className="
                      flex items-center
                      gap-2
                      text-[15px]
                      font-semibold
                      text-gray-800
                      hover:text-lime-500
                      transition-all
                    "
                  >

                    <User2 size={19} />

                    <span>
                      Sign in
                    </span>

                  </NavLink>

                  {/* CART */}

                  <button
                    className="
                      flex items-center
                      gap-2
                      bg-[#ececef]
                      text-gray-500
                      px-5
                      h-[48px]
                      rounded-xl
                      font-semibold
                      text-[14px]
                      hover:bg-gray-200
                      transition-all
                    "
                  >

                    <ShoppingBag
                      size={18}
                    />

                    <span>
                      My Cart
                    </span>

                  </button>

                </motion.div>
              )
            }
          </AnimatePresence>
        </div>
      </nav>
    </>
  );
};

export default Navbar;