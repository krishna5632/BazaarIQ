import React, {
  useEffect,
  useState
} from "react";

import ProductComparison
from "../components/Product/ProductComparison";

const SearchPage = () => {

  const [products,
    setProducts] =
    useState([]);

  // =========================
  // GET PRODUCTS
  // =========================

  useEffect(() => {

    const storedProducts =

      JSON.parse(

        localStorage.getItem(
          "products"
        )
      ) || [];

    setProducts(
      storedProducts
    );

  }, []);

  return (

    <div
      className="
        min-h-screen
        bg-[#f7f7f7]
        pt-28
      "
    >

      <ProductComparison
        products={products}
      />

    </div>
  );
};

export default SearchPage;