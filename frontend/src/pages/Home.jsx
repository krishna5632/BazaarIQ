// pages/Home.jsx

import React from "react";

import {

  motion

} from "framer-motion";

const categories = [

  {
    name: "Fresh Vegetables",
    image:
      "https://m.media-amazon.com/images/I/61T3oOsxVyL.png"
  },

  {
    name: "Fresh Fruits",
    image:
      "https://m.media-amazon.com/images/I/61NIHBubgGL.png"
  },

  {
    name: "Dairy, Bread & Eggs",
    image:
      "https://m.media-amazon.com/images/I/61KUC1gxyhL.png"
  },

  {
    name: "Rice, Atta & Dal",
    image:
      "https://m.media-amazon.com/images/I/71Srxb3R9lL.png"
  },

  {
    name: "Oils & Masala",
    image:
      "https://m.media-amazon.com/images/I/71DatTKU4SL.png"
  },

  {
    name: "Chicken & Fish",
    image:
      "https://m.media-amazon.com/images/I/71vUhhTquzL.png"
  },

  {
    name: "Indian Snacks",
    image:
      "https://m.media-amazon.com/images/I/715Ri2C+zRL.png"
  },

  {
    name: "Coffee & Tea",
    image:
      "https://m.media-amazon.com/images/I/71X2rG44ITL.png"
  },
  {
    name: "Chocolates & Ice-cream",
    image:
      "https://m.media-amazon.com/images/I/718VRxAaU6L.png"
  },

  {
    name: "Chips & Munchies",
    image:
      "https://m.media-amazon.com/images/I/71tKPq4LlTL.png"
  },
  {
    name: "Biscuits & Cookies",
    image:
      "https://m.media-amazon.com/images/I/71EiN+cVz2L.png"
  },

  {
    name: "Laundry & Dishcare",
    image:
      "https://m.media-amazon.com/images/I/71W87Kvss-L.png"
  },
  {
    name: "Household Cleaners",
    image:
      "https://m.media-amazon.com/images/I/71E4ckLNAQL.png"
  },

  {
    name: "PC & Electronics",
    image:
      "https://m.media-amazon.com/images/I/61X-bifoPgL.png"
  }
];

const carts = [

  {
    name: "Zepto",
    price: "₹1,325",
    logo: "🟣"
  },

  {
    name: "Blinkit",
    price: "₹1,295",
    logo: "",
    active: true
  },

  {
    name: "Instamart",
    price: "₹1,342",
    logo: "🟠"
  },

  {
    name: "Amazon",
    price: "₹1,417",
    logo: "🟢"
  }
];

const Home = () => {

  return (

    <div
      className="
        min-h-screen
        bg-[#f7f7f7]
        pt-32
        pb-20
      "
    >

      {/* =========================
          HERO SECTION
      ========================= */}

      <section
        className="
          max-w-7xl
          mx-auto
          px-4
          text-center
        "
      >

        {/* CART COMPARISON */}

        {/* <div
          className="
            flex
            justify-center
            gap-3
            flex-wrap
            mb-10
          "
        >

          {

            carts.map(

              (cart, index) => (

                <motion.div

                  key={index}

                  initial={{
                    opacity: 0,
                    y: 20
                  }}

                  animate={{
                    opacity: 1,
                    y: 0
                  }}

                  transition={{
                    delay: index * 0.1
                  }}

                  className={`
                    w-[110px]
                    rounded-2xl
                    border
                    bg-white
                    px-4
                    py-3
                    shadow-sm
                    transition-all
                    hover:-translate-y-1

                    ${
                      cart.active

                        ? "border-lime-400 scale-105"

                        : "border-gray-200"
                    }
                  `}
                >

                  <div
                    className="
                      text-3xl
                      mb-2
                    "
                  >
                    {cart.logo}
                  </div>

                  <p
                    className="
                      text-sm
                      font-semibold
                      text-gray-800
                    "
                  >
                    {cart.name}
                  </p>

                  <p
                    className="
                      text-[13px]
                      text-gray-400
                      mt-1
                    "
                  >
                    12 items
                  </p>

                  <p
                    className={`
                      mt-2
                      text-sm
                      font-bold

                      ${
                        cart.active

                          ? "text-lime-600"

                          : "text-red-500"
                      }
                    `}
                  >
                    {cart.price}
                  </p>

                </motion.div>
              )
            )
          }
        </div> */}

        {/* MAIN HEADING */}

        <motion.h1

          initial={{
            opacity: 0,
            y: 20
          }}

          animate={{
            opacity: 1,
            y: 0
          }}

          transition={{
            delay: 0.2
          }}

          className="
            text-5xl
            md:text-7xl
            font-black
            tracking-tight
            leading-tight
            text-[#0b1020]
          "
        >

          Compare & Buy Grocery
          <br />
          at the Cheapest Price

        </motion.h1>

        {/* SUBHEADING */}

        <motion.p

          initial={{
            opacity: 0,
            y: 20
          }}

          animate={{
            opacity: 1,
            y: 0
          }}

          transition={{
            delay: 0.3
          }}

          className="
            mt-6
            text-2xl
            text-gray-500
            font-medium
          "
        >

          Save money in under 60 seconds

        </motion.p>
      </section>

      {/* =========================
          CATEGORY SECTION
      ========================= */}

      <section
        className="
          max-w-7xl
          mx-auto
          px-4
          mt-24
        "
      >

        <h2
          className="
            text-3xl
            font-bold
            text-[#0b1020]
            mb-10
          "
        >
          Browse Categories
        </h2>

        {/* GRID */}

        <div
          className="
            grid
            grid-cols-2
            sm:grid-cols-3
            md:grid-cols-4
            lg:grid-cols-5
            xxl:grid-cols-6
            gap-6
          "
        >

          {

            categories.map(

              (category, index) => (

                <motion.div

                  key={index}

                  initial={{
                    opacity: 0,
                    y: 30
                  }}

                  whileInView={{
                    opacity: 1,
                    y: 0
                  }}

                  viewport={{
                    once: true
                  }}

                  transition={{
                    delay: index * 0.05
                  }}

                  whileHover={{
                    y: -6
                  }}

                  className="
                    bg-white
                    rounded-3xl
                    border
                    border-gray-200
                    p-4
                    cursor-pointer
                    transition-all
                    hover:shadow-lg
                  "
                >

                  {/* IMAGE */}

                  <div
                    className="
                      bg-[#eef2e8]
                      rounded-3xl
                      overflow-hidden
                      h-[180px]
                      flex items-center
                      justify-center
                    "
                  >

                    <img
                      src={category.image}
                      alt={category.name}
                      className="
                        w-full
                        h-full
                        object-cover
                        hover:scale-105
                        transition-all
                        duration-300
                      "
                    />

                  </div>

                  {/* TITLE */}

                  <h3
                    className="
                      mt-4
                      text-[17px]
                      font-semibold
                      text-[#0b1020]
                    "
                  >
                    {category.name}
                  </h3>

                </motion.div>
              )
            )
          }
        </div>
      </section>
    </div>
  );
};

export default Home;